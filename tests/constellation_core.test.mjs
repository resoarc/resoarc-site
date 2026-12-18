// SPDX-FileCopyrightText: 2026 ResoArc
// SPDX-License-Identifier: MIT
import test from 'node:test';
import assert from 'node:assert/strict';
import {WORDS,choices,newToken,parseToken,sceneSpec} from '../site/constellation/constellation-core-v1.mjs';
test('36 unique values, 7140 combinations',()=>{assert.equal(WORDS.length,36);assert.equal(new Set(WORDS.map(x=>x[0])).size,36);assert.equal(36*35*34/6,7140)});
test('9 distinct randomized choices',()=>{const observed=new Set();for(let i=0;i<100;i++){const x=choices();assert.equal(new Set(x).size,9);assert(x.every(i=>i>=0&&i<36));observed.add(x.join(','))}assert(observed.size>95)});
test('canonical ordering and deterministic spec',()=>{const t=newToken([35,0,12]);const a=parseToken(t);assert.deepEqual(a.ids,[0,12,35]);assert.deepEqual(sceneSpec(a),sceneSpec(parseToken(t)));assert.equal(a.nonce.length,32)});
test('random ID and distinct scene across same choices',()=>{const ids=new Set(),scenes=new Set();for(let i=0;i<1000;i++){const t=newToken([0,1,2]);ids.add(t);scenes.add(JSON.stringify(sceneSpec(parseToken(t))))}assert.equal(ids.size,1000);assert.equal(scenes.size,1000)});
test('malformed and unsafe input rejected',()=>{for(const t of ['', '#','<script>', '#v1.000000.'+'a'.repeat(32),'#v1.0001zz.'+'a'.repeat(32),'#v2.000102.'+'a'.repeat(32),'#v1.020100.'+'a'.repeat(32),'#v1.000102.'+'x'.repeat(32),'#v1.000102.'+'a'.repeat(33)])assert.equal(parseToken(t),null);for(const ids of [[0,0,1],[0,1,36],[0,1],[1,2,3,4],[1,2,2.5]])assert.throws(()=>newToken(ids))});
