import test from 'node:test';
import assert from 'node:assert/strict';
import {normalize} from './lib.js';
test('filters missing coordinates and converts state vectors',()=>{
 const row=['abc123',' BA123 ','UK',0,0,-0.4,51.5,9000,false,220,90,2];
 assert.equal(normalize([row,[]]).length,1);
 assert.equal(normalize([row])[0].callsign,'BA123');
 assert.equal(normalize([row])[0].lat,51.5);
});
test('falls back to the aircraft address',()=>{
 const row=['abc123',null,'UK',0,0,0,0,null,false,null,null,null,null,123];
 assert.equal(normalize([row])[0].callsign,'ABC123');
 assert.equal(normalize([row])[0].altitude,123);
});