const fs=require('fs'); global.window={}; 
eval(fs.readFileSync(__dirname+'/../config-defaut.js','utf8'));
const t=fs.readFileSync(__dirname+'/Configuration.template.gs','utf8');
fs.writeFileSync(__dirname+'/Configuration.gs', t.replace('__DEFAUT__', JSON.stringify(window.CONFIG_DEFAUT, null, 1)));
