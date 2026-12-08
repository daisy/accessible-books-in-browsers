package org.daisy.pipeline.epub3_to_webbook;

import java.io.BufferedReader;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.FileAlreadyExistsException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Stream;

import org.daisy.common.messaging.MessageAppender;
import org.daisy.common.shell.BinaryFinder;
import org.daisy.common.shell.CommandRunner;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Runs the web book converter, which this jar carries under webbook-converter/ (built by
 * convert/scripts/build-node-bundle.mjs). It is unpacked once per version into the temporary
 * folder and run with Node.
 *
 * Settings, each a system property or an environment variable:
 * - epub3-to-webbook.node / WEBBOOK_NODE: the Node to run it with, else node on PATH. An Electron
 *   app can name its own executable here and set ELECTRON_RUN_AS_NODE=1 in the engine's environment.
 * - WEBBOOK_FFMPEG (environment only, read by the converter): an FFmpeg 6 or later, else ffmpeg on PATH.
 * - epub3-to-webbook.converter-script / WEBBOOK_CONVERTER_SCRIPT and epub3-to-webbook.template /
 *   WEBBOOK_CONVERTER_TEMPLATE: a converter to use instead of the bundled one (development).
 */
public final class Epub3ToWebbookRunner {

	private static final Logger LOGGER = LoggerFactory.getLogger(Epub3ToWebbookRunner.class);
	private static final String BUNDLE = "webbook-converter/";

	private final File node;
	private File converterScript;
	private File template;

	public Epub3ToWebbookRunner() {
		String configuredNode = setting("epub3-to-webbook.node", "WEBBOOK_NODE");
		node = configuredNode != null
			? new File(configuredNode)
			: new File(BinaryFinder.find("node").orElseThrow(
				() -> new NoSuchElementException("Node.js was not found on PATH; set WEBBOOK_NODE")));
		String script = setting("epub3-to-webbook.converter-script", "WEBBOOK_CONVERTER_SCRIPT");
		String templateDir = setting("epub3-to-webbook.template", "WEBBOOK_CONVERTER_TEMPLATE");
		if (script != null || templateDir != null) {
			if (script == null || templateDir == null)
				throw new IllegalStateException("Set both WEBBOOK_CONVERTER_SCRIPT and WEBBOOK_CONVERTER_TEMPLATE, or neither");
			converterScript = requireFile(new File(script));
			template = requireDirectory(new File(templateDir));
		}
	}

	// The script's options, from the bundled converter's options.txt (convert/scripts/pipeline-script.mjs):
	// name, kind (boolean or string), flag, negation flag, default
	private static final class Option {
		final String name, kind, flag, negation, defaultValue;
		Option(String[] fields) {
			name = fields[0]; kind = fields[1];
			flag = fields.length > 2 ? fields[2] : ""; negation = fields.length > 3 ? fields[3] : "";
			defaultValue = fields.length > 4 ? fields[4] : "";
		}
	}
	private List<Option> options;

	public synchronized List<String> optionNames() throws IOException {
		List<String> names = new ArrayList<>();
		for (Option option : options()) names.add(option.name);
		return names;
	}

	private synchronized List<Option> options() throws IOException {
		if (options == null) {
			List<Option> read = new ArrayList<>();
			try (BufferedReader lines = new BufferedReader(new InputStreamReader(resource("options.txt"), StandardCharsets.UTF_8))) {
				for (String line; (line = lines.readLine()) != null; )
					if (!line.isEmpty()) read.add(new Option(line.split("\t", -1)));
			}
			options = read;
		}
		return options;
	}

	/**
	 * Converts source into the folder result, and moves the conversion report into the folder report:
	 * it describes the conversion and isn't part of the web book. values holds the script's options by name: a boolean
	 * passes its flag when true and its negation when false, a string its flag and value when it
	 * isn't empty and differs from its default (the converter applies the default itself).
	 */
	public void convert(File source, File result, File report, Map<String,String> values) throws Throwable {
		if (converterScript == null) unpackBundledConverter();
		List<String> command = new ArrayList<>();
		command.add(node.getAbsolutePath());
		command.add(converterScript.getAbsolutePath());
		command.add("convert");
		command.add(source.getAbsolutePath());
		command.add(result.getAbsolutePath());
		command.add(template.getAbsolutePath());
		for (Option option : options()) {
			String value = values.getOrDefault(option.name, "").trim();
			if ("boolean".equals(option.kind)) {
				boolean on = "true".equals(value) || "1".equals(value);
				String flag = on ? option.flag : option.negation;
				if (!value.isEmpty() && !flag.isEmpty()) command.add(flag);
			} else if (!value.isEmpty() && !value.equals(option.defaultValue) && !option.flag.isEmpty()) {
				command.add(option.flag);
				command.add(value);
			}
		}
		// The converter says why it failed on its error output, which goes to the job's messages, and
		// exits with a non-zero code; the job then fails instead of reporting success
		// Pipeline adds a log call to the job's messages only on the job's own thread, and the
		// converter's output is read on others: its lines go to the job's active message block instead
		MessageAppender block = MessageAppender.getActiveBlock();
		Logger messages = block != null ? block.asLogger() : LOGGER;
		int exitCode = new CommandRunner(command)
			.consumeOutput(output -> logConverterOutput(output, messages))
			.consumeError(errors -> logConverterErrors(errors, messages))
			.run();
		if (exitCode != 0)
			throw new RuntimeException("The conversion failed (exit code " + exitCode + "). The messages above say why.");
		// The converter writes its report and log beside the book's folder (result-conversion-report.md,
		// result-conversion.log). The report becomes the job's Conversion report result; the log repeats
		// the job's messages, which Pipeline keeps in the job's log.
		Path folder = result.toPath().toAbsolutePath();
		Files.deleteIfExists(folder.resolveSibling(folder.getFileName() + "-conversion.log"));
		Files.createDirectories(report.toPath());
		Path conversionReport = folder.resolveSibling(folder.getFileName() + "-conversion-report.md");
		if (Files.exists(conversionReport))
			Files.move(conversionReport, report.toPath().resolve("conversion-report.md"), StandardCopyOption.REPLACE_EXISTING);
	}

	// The converter logs one "level: message" line per message on its standard output. Each becomes a
	// job message at that level, so progress shows as progress and warnings as warnings; a line
	// without a level (part of a longer message) keeps the level before it.
	// What the converter writes to its error output (why a conversion failed): one error message
	// per line
	private static void logConverterErrors(InputStream errors, Logger messages) throws IOException {
		BufferedReader lines = new BufferedReader(new InputStreamReader(errors, StandardCharsets.UTF_8));
		for (String line; (line = lines.readLine()) != null; )
			if (!line.trim().isEmpty()) messages.error(line.trim());
	}

	private static final Pattern LOG_LINE = Pattern.compile("^(error|warn|info|verbose|debug|silly): ?(.*)$");

	private static void logConverterOutput(InputStream output, Logger messages) throws IOException {
		BufferedReader lines = new BufferedReader(new InputStreamReader(output, StandardCharsets.UTF_8));
		String level = "info";
		for (String line; (line = lines.readLine()) != null; ) {
			line = line.replaceAll("\u001B\\[[0-9;]*m", "");
			Matcher m = LOG_LINE.matcher(line);
			String message = line;
			if (m.matches()) { level = m.group(1); message = m.group(2); }
			if (message.trim().isEmpty()) continue;
			switch (level) {
				case "error": messages.error(message); break;
				case "warn": messages.warn(message); break;
				case "info": messages.info(message); break;
				default: messages.debug(message);
			}
		}
	}

	// The folder is named by a hash of files.txt and of every file it lists, so a new converter
	// gets a new folder. It is written beside its final name and renamed into place, so a job
	// never sees a half-written converter, even with several jobs starting at once.
	private synchronized void unpackBundledConverter() throws IOException {
		if (converterScript != null) return;
		List<String> files = new ArrayList<>();
		try (BufferedReader list = new BufferedReader(new InputStreamReader(resource("files.txt"), StandardCharsets.UTF_8))) {
			for (String line; (line = list.readLine()) != null; )
				if (!line.isEmpty()) files.add(line);
		}
		Path target = Paths.get(System.getProperty("java.io.tmpdir"), "daisy-pipeline-webbook-converter-" + contentHash(files));
		if (!Files.isRegularFile(target.resolve("files.txt"))) {
			Path staging = Files.createTempDirectory(target.getParent(), target.getFileName() + "-");
			try {
				for (String file : files) {
					Path destination = staging.resolve(file).normalize();
					if (!destination.startsWith(staging))
						throw new IOException("Bundled converter file outside its folder: " + file);
					Files.createDirectories(destination.getParent());
					try (InputStream in = resource(file)) {
						Files.copy(in, destination);
					}
				}
				try (InputStream in = resource("files.txt")) {
					Files.copy(in, staging.resolve("files.txt"));
				}
				try {
					Files.move(staging, target, StandardCopyOption.ATOMIC_MOVE);
					LOGGER.info("Unpacked the web book converter to {}", target);
				} catch (FileAlreadyExistsException | AtomicMoveNotSupportedException e) {
					// Another job unpacked the same converter first
					if (!Files.isRegularFile(target.resolve("files.txt"))) throw e;
				} catch (IOException e) {
					if (!Files.isRegularFile(target.resolve("files.txt"))) throw e;
				}
			} finally {
				deleteRecursively(staging);
			}
		}
		converterScript = requireFile(target.resolve("build/index.js").toFile());
		template = requireDirectory(target.resolve("template").toFile());
	}

	private static String contentHash(List<String> files) throws IOException {
		try {
			MessageDigest digest = MessageDigest.getInstance("SHA-256");
			byte[] buffer = new byte[64 * 1024];
			for (String file : files) {
				digest.update(file.getBytes(StandardCharsets.UTF_8));
				digest.update((byte) 0);
				try (InputStream in = resource(file)) {
					for (int read; (read = in.read(buffer)) != -1; ) digest.update(buffer, 0, read);
				}
			}
			StringBuilder hex = new StringBuilder();
			for (byte b : digest.digest()) hex.append(String.format("%02x", b));
			return hex.substring(0, 16);
		} catch (java.security.NoSuchAlgorithmException e) {
			throw new IOException(e);
		}
	}

	private static InputStream resource(String file) throws IOException {
		InputStream in = Epub3ToWebbookRunner.class.getClassLoader().getResourceAsStream(BUNDLE + file);
		if (in == null) throw new IOException("The jar has no bundled converter file " + BUNDLE + file);
		return in;
	}

	private static void deleteRecursively(Path dir) {
		if (!Files.exists(dir)) return;
		try (Stream<Path> paths = Files.walk(dir)) {
			paths.sorted(Comparator.reverseOrder()).forEach(p -> p.toFile().delete());
		} catch (IOException e) {
			LOGGER.debug("Could not remove {}", dir, e);
		}
	}

	private static String setting(String property, String environment) {
		String value = System.getProperty(property);
		if (value == null || value.trim().isEmpty()) value = System.getenv(environment);
		return value == null || value.trim().isEmpty() ? null : value.trim();
	}

	private static File requireFile(File file) {
		if (!file.isFile())
			throw new IllegalStateException("File not found at " + file.getAbsolutePath());
		return file;
	}

	private static File requireDirectory(File directory) {
		if (!directory.isDirectory())
			throw new IllegalStateException("Directory not found at " + directory.getAbsolutePath());
		return directory;
	}
}
