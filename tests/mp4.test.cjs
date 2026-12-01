const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const check=require('../mp4check.js'),dir=path.resolve(__dirname,'../test-results');
test('Original two-minute file is rejected for structural/timing faults',()=>{
 const r=check.inspect(fs.readFileSync(path.join(dir,'two-minute.mp4')));
 assert.equal(r.video[0].avc.profileName,'Constrained Baseline');assert.equal(r.video[0].avc.level,40);assert.equal(r.fragments,37);assert.equal(r.video[0].samples,3520);
 assert.equal(r.audio[0].aac.audioObjectType,2);assert.equal(r.audio[0].aac.sampleRate,48000);assert.equal(r.audio[0].aac.channels,2);
 assert.equal(r.video[0].durationDistribution.reduce((n,x)=>n+x.count,0),3520);assert.equal(r.video[0].durationDistribution.length,r.video[0].distinctDurations);
 const issues=check.validate(r,{audio:true,width:1080,height:1920});assert(issues.some(s=>/Parçalı/.test(s)));assert(issues.some(s=>/süre 0/.test(s)));assert(issues.some(s=>/Kare süreleri eşit değil/.test(s)));
});
test('Local MP4 bundle matches documented immutable version and license',()=>{
 const {createHash}=require('node:crypto'),vendor=path.resolve(__dirname,'../vendor');
 assert.equal(createHash('sha256').update(fs.readFileSync(path.join(vendor,'mediabunny-mp4.min.js'))).digest('hex'),'232ee69d7d21079b4988c2f642ef2e77e70918f5bade5ff44a60ee785b35bd57');assert.match(fs.readFileSync(path.join(vendor,'mediabunny-LICENSE.txt'),'utf8'),/Mozilla Public License/);
});
