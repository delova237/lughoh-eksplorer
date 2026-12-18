// Pure logic and static render regression check. Run: node tests/minigames-check.cjs
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const ts=require('typescript');
const React=require('react');
const {renderToStaticMarkup}=require('react-dom/server');
// Load project TS/TSX in CommonJS for this test only; ignore stylesheet imports.
for(const ext of ['.ts','.tsx']) require.extensions[ext]=(module,filename)=>{
 let source=fs.readFileSync(filename,'utf8');
 if(filename.endsWith('/MiniGames.tsx')) source+='\nexport {games,sentenceBank,buildSentenceBlocks,sentenceBoardSize,emptySentenceBoard,validateSentencePlacement};';
 module._compile(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText,filename);
};
require.extensions['.css']=()=>{};
const {default:MiniGames,MINI_GAME_IDS,normalizeGameProgress,games,sentenceBank,buildSentenceBlocks,sentenceBoardSize,emptySentenceBoard,validateSentencePlacement}=require('../src/MiniGames.tsx');
const {MAX_LIVES}=require('../src/GameSession.tsx');
assert.deepEqual(games.map(g=>g.id),[...MINI_GAME_IDS]);
assert.equal(games.length,6);
assert.equal(games.filter(g=>g.name==='Sentence Builder').length,1);
const progress={unlockedLevel:4,completedLevels:[1,2,3],bestScore:100};
assert.deepEqual(normalizeGameProgress({blast:progress,builder:{},obby:{},map:{},stickman:{}}),{'sentence-builder':progress});
assert.equal(MAX_LIVES,5);
const markup=renderToStaticMarkup(React.createElement(MiniGames,{mascot:null,gameProgress:{},onProgressChange:()=>{}}));
assert.equal((markup.match(/class="mg-game-card /g)||[]).length,6);
assert.match(markup,/grid-cols-1 sm:grid-cols-2 lg:grid-cols-3/);
for(const oldName of ['Block Blast','Arabic Escape Room','Explorer Map','Stickman Dash']) assert.ok(!markup.includes(oldName));
let tested=0;
for(let level=1;level<=20;level++){
 const group=Math.floor((level-1)/5),roundCount=[2,3,4,5][group];
 for(let round=0;round<roundCount;round++){
  const spec=sentenceBank[group*5+((level-1)%5+round)%5],size=sentenceBoardSize(spec,level),tray=buildSentenceBlocks(spec,round,level);
  assert.ok(size.cols>=spec.tokens.length&&size.cols<=6);
  assert.equal(size.rows,level<=5?3:4);
  if(level<=5) assert.ok(size.cols===4||size.cols===5);
  const board=emptySentenceBoard(spec,level);
  const correct=tray.filter(b=>b.tokenIndex!==null).sort((a,b)=>a.tokenIndex-b.tokenIndex);
  const decoy=tray.find(b=>b.tokenIndex===null);
  assert.deepEqual(correct.map(b=>b.word),spec.tokens);
  assert.ok(decoy);
  assert.ok(validateSentencePlacement(board,decoy,0,0,spec.tokens.length));
  assert.ok(validateSentencePlacement(board,correct[1],0,0,spec.tokens.length));
  for(let i=0;i<correct.length;i++){
   assert.equal(validateSentencePlacement(board,correct[i],0,i,spec.tokens.length),null);
   board[0][i]=correct[i];
   assert.ok(validateSentencePlacement(board,correct[i],0,i,spec.tokens.length));
   if(i===0) assert.ok(validateSentencePlacement(board,correct[1],1,1,spec.tokens.length));
  }
  assert.deepEqual(board[0].slice(0,spec.tokens.length).map(b=>b.word),spec.tokens);
  tested++;
 }
}
// Every registered game has the global life hook and penalty call in its component.
const code=fs.readFileSync(path.join(__dirname,'../src/MiniGames.tsx'),'utf8');
const ast=ts.createSourceFile('MiniGames.tsx',code,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
for(const name of ['SnakesAdventureGame','WordMatchPairsGame','SentenceBuilderGame','PictureSentenceGame','MemoryPairsGame','WordHuntGridGame']){
 const fn=ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text===name);
 assert.ok(fn);
 assert.match(fn.getText(ast),/useGameSession\(\)/);
 assert.match(fn.getText(ast),/loseLife\(\)/);
}
assert.match(code,/lives===0\?<div className="mg-global-gameover"/);
assert.match(code,/setAttempt\(v=>v\+1\)/);
console.log('PASS: 6 rendered cards, migration, 5 lives wiring, '+tested+' Sentence Builder rounds and wrong placements.');
