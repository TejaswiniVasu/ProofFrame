import './server.js'
const base='http://127.0.0.1:4319'
const history=await (await fetch(base+'/history')).json()
if(!history.length)await fetch(base+'/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lang:'hi'})})
