const apiKey = 'AQ.Ab8RN6I5tBnL36TUSgwAnGutxgj5FNAAvpXZGAU9DzcmJibVEw';
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
fetch(url).then(r=>r.json()).then(d=>{
  if (d.error) console.error(d.error);
  else console.log(d.models.map(m=>m.name).join('\n'));
}).catch(console.error);
