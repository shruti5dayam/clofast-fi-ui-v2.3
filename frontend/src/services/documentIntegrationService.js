export const documentIntegrationService = {
  isCompatible(output) {
    return output?.type === 'document' && /\.(docx|pdf)$/i.test(output?.name || '');
  },
  prepareOutputs({ outputs, run, includeFinancialTables = true }) {
    return {
      mode: 'demo',
      document: 'new',
      includeFinancialTables,
      sections: outputs.map((output) => ({ id: output.id, title: output.name.replace(/\.(docx|pdf)$/i, ''), version: output.version })),
      runId: run.id,
      message: `${outputs.length} output${outputs.length === 1 ? '' : 's'} prepared for Docs — demo integration`,
    };
  },
};
