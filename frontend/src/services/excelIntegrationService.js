export const excelIntegrationService = {
  isCompatible(output) {
    return output?.type !== 'document' && /\.xlsx$/i.test(output?.name || '');
  },
  prepareOutputs({ outputs, run }) {
    return {
      mode: 'demo',
      workbook: 'new',
      worksheets: outputs.map((output) => ({ id: output.id, name: output.name.replace(/\.xlsx$/i, '').slice(0, 31), version: output.version })),
      runId: run.id,
      message: `${outputs.length} output${outputs.length === 1 ? '' : 's'} prepared for Excel — demo integration`,
    };
  },
};
