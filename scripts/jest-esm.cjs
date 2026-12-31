const ts = require('typescript');
module.exports = {
  process(source, fileName) {
    const options = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, allowJs: true };
    return { code: ts.transpileModule(source, {fileName, compilerOptions: options}).outputText };
  }
};
