// Jest 29 executes the CommonJS suite in a VM. TypeBox publishes .mjs only.
const ts = require('typescript');

module.exports = {
  process(source) {
    const { outputText } = ts.transpileModule(source, {
      // TypeScript preserves ESM for a .mjs filename even with module: CommonJS.
      fileName: 'typebox.js',
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ESNext,
        allowJs: true,
      },
    });
    return { code: outputText };
  },
};
