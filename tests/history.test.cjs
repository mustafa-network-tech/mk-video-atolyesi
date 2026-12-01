const {test}=require('node:test'),assert=require('node:assert/strict');
const History=require('../history.js');
test('50 edits undo/redo exactly; snapshots contain only settings and asset IDs',()=>{
 const original={scenes:[{id:'s1',assetId:'file-1',text:'başlangıç',dur:5}],audioAssets:{nar:'audio-1'}};
 const h=new History(original),state=structuredClone(original);
 for(let i=0;i<50;i++){state.scenes[0].text='Düzenleme '+i;h.commit(state);}
 const last=structuredClone(state);let restored;for(let i=0;i<50;i++)restored=h.undo();assert.deepEqual(restored,original);for(let i=0;i<50;i++)restored=h.redo();assert.deepEqual(restored,last);
 assert(!JSON.stringify(h.entries).includes('data:'));assert(h.entries.every(s=>s.scenes[0].assetId==='file-1'));
});
test('slider gesture is one step, redo branch is discarded, at least 100 steps retained',()=>{
 const h=new History({zoom:1});for(let i=0;i<30;i++)h.commit({zoom:1+i/10},'zoom');assert.equal(h.entries.length,2);assert.deepEqual(h.undo(),{zoom:1});h.commit({zoom:4});assert.equal(h.canRedo,false);
 for(let i=0;i<130;i++)h.commit({zoom:i});let count=0;while(h.canUndo){h.undo();count++;}assert.equal(count,120);
});
