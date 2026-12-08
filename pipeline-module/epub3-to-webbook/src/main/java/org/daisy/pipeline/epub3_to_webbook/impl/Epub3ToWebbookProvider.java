package org.daisy.pipeline.epub3_to_webbook.impl;

import java.io.File;
import java.net.URI;
import java.util.LinkedHashMap;
import java.util.Map;

import com.xmlcalabash.core.XProcRuntime;
import com.xmlcalabash.library.DefaultStep;
import com.xmlcalabash.runtime.XAtomicStep;

import net.sf.saxon.s9api.QName;
import net.sf.saxon.s9api.SaxonApiException;

import org.daisy.common.xproc.XProcMonitor;
import org.daisy.common.xproc.calabash.XProcStep;
import org.daisy.common.xproc.calabash.XProcStepProvider;
import org.daisy.pipeline.epub3_to_webbook.Epub3ToWebbookRunner;

import org.osgi.service.component.annotations.Activate;
import org.osgi.service.component.annotations.Component;

@Component(
	name = "epub3-to-webbook-step",
	service = { XProcStepProvider.class },
	property = { "type:String={http://www.daisy.org/ns/pipeline/xproc/internal}epub3-to-webbook" }
)
public class Epub3ToWebbookProvider implements XProcStepProvider {

	private Epub3ToWebbookRunner converter;

	@Activate
	public void init() {
		converter = new Epub3ToWebbookRunner();
	}

	@Override
	public XProcStep newStep(XProcRuntime runtime, XAtomicStep step, XProcMonitor monitor,
	                         Map<String,String> properties) {
		return new Epub3ToWebbookStep(runtime, step, converter);
	}

	private static final class Epub3ToWebbookStep extends DefaultStep implements XProcStep {

		private static final QName _source = new QName("source");
		private static final QName _result = new QName("result");
		private static final QName _report = new QName("report");

		private final Epub3ToWebbookRunner converter;

		private Epub3ToWebbookStep(XProcRuntime runtime, XAtomicStep step,
		                          Epub3ToWebbookRunner converter) {
			super(runtime, step);
			this.converter = converter;
		}

		@Override
		public void reset() {
			// This step has no ports or per-run state to reset.
		}

		@Override
		public void run() throws SaxonApiException {
			super.run();
			try {
				File source = new File(new URI(getOption(_source).getString()));
				File result = new File(new URI(getOption(_result).getString()));
				File report = new File(new URI(getOption(_report).getString()));
				// Every other option is one of the converter's, as its options.txt lists them
				Map<String,String> options = new LinkedHashMap<>();
				for (String name : converter.optionNames())
					options.put(name, getOption(new QName(name), ""));
				converter.convert(source, result, report, options);
			} catch (Throwable e) {
				throw XProcStep.raiseError(e, step);
			}
		}
	}
}
