const wishes={
general:['General','Wishing you a restful break and a bright new year.'],
members:['Members','Thanks for being part of UCL AI Society. See you next term!'],
crew:['Committee','Thanks for all the work that nobody sees. It means a lot.'],
builders:['AgentVerse','Thanks for building with us at AgentVerse. Enjoy the break!'],
speaker:['Speakers','Thank you for making time for our students this year.'],
partner:['Partners','It’s been a pleasure working with you. Merry Christmas to those who celebrate, and we hope your festive season is full of joy, rest and good company. See you in the new year!'],
friend:['Friends','So glad we met. Let’s catch up in January.']
};
const greetings=['Merry Christmas','Season’s greetings','Happy New Year'];
const signature='UCL AI Society';
const message='Merry Christmas to all who celebrate. We hope your festive season is full of joy, rest and good company. Thank you for being part of our year.';
// Chat apps cut long links, so a link carries a number for these messages. Only add to the end: sent links rely on the order.
const known=[
message,
'It’s been a pleasure working with you. Merry Christmas to those who celebrate, and we hope your festive season is full of joy, rest and good company. See you in the new year!',
'It’s been great working with you. Merry Christmas and a happy new year. Looking forward to working with you soon!',
'Wishing you a restful break and a bright new year.',
'Thanks for being part of UCL AI Society. See you next term!',
'Thanks for all the work that nobody sees. It means a lot.',
'Thanks for building with us at AgentVerse. Enjoy the break!',
'Thank you for making time for our students this year.',
'So glad we met. Let’s catch up in January.'
];
// Older links held the whole message. If one arrives cut short, put the rest back.
function mend(note){
 const cut=note.replace(/[\ufffd%][^ ]*$/,'').trim();
 return cut.length>19&&!/[.!?]$/.test(cut)&&known.find(m=>m.startsWith(cut))||note
}
// "To Priya and team at Acme", then "Hi Priya," above the message.
const addressee=o=>o.who?'To '+o.who+(o.org?' and team at '+o.org:''):o.org?'To the team at '+o.org:'';
const hello=o=>!o.note?'':o.who?'Hi '+o.who+',':o.org?'Hi team,':'';
const looks=['paper','tree','quad','frost'];
const clean=(s,n)=>Array.from((s||'').replace(/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim()).slice(0,n).join('');
function params(url){
 let q=url.searchParams,h=new URLSearchParams(url.hash.slice(1)),aud=Object.hasOwn(wishes,q.get('for'))?q.get('for'):'general';
 return {look:looks.includes(q.get('design'))?q.get('design'):'paper',g:greetings[Number(q.get('g'))]||greetings[0],who:clean(q.get('to'),48),note:h.has('note')?clean(h.get('note'),140):wishes[aud][1],from:clean(h.get('from'),48)||(aud==='friend'?'A friend':'UCL AI Society')}
}
// The covering messages offered after copying a link.
function drafts(o,href){
 const newYear=o.g===greetings[2],name=o.who||(o.org?'team':''),wish=newYear?'Hope you had a lovely break.':'Hope you’re having a lovely festive period.';
 const gift='Here’s a small token of appreciation for our partnership, from all of us at UCL AI Society:\n\n'+href+'\n\nFeel free to share it with '+(o.org||!o.who?'the':'your')+' team!';
 return {
 chat:(name?'Hi '+name+', ':'Hi, ')+o.g+'! '+wish+'\n\n'+gift,
 mail:(name?'Hi '+name+',':'Hello,')+'\n\n'+o.g+'! '+wish+'\n\n'+gift+'\n\nBest wishes,\n'+o.from+(/AI Society/i.test(o.from)?'':'\nUCL AI Society'),
 subject:o.g+' from UCL AI Society'
 }
}
