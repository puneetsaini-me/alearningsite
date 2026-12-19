importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
const ready=loadPyodide();
onmessage=async e=>{let o='',r='';try{const p=await ready;p.setStdout({batched:s=>o+=s+'\n'});p.setStderr({batched:s=>r+=s+'\n'});await p.runPythonAsync(e.data)}catch(x){r+=x.message}postMessage({o,r})};
