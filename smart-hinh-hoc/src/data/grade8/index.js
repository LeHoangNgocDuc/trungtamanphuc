import {createBatch1Lessons} from './batch1-quads-base.js';
import {createBatch2Lessons} from './batch2-quads-special.js';
import {createBatch3Lessons} from './batch3-rhombus-square.js';
import {createBatch4Lessons} from './batch4-thales.js';
import {createBatch5Lessons} from './batch5-coordinates.js';
import {createBatch6Lessons} from './batch6-similarity.js';
import {createBatch7Lessons} from './batch7-pythagoras.js';
import {createBatch8Lessons} from './batch8-pyramids3d.js';

export function createGrade8Lessons(){
 return [
  ...createBatch1Lessons(),
  ...createBatch2Lessons(),
  ...createBatch3Lessons(),
  ...createBatch4Lessons(),
  ...createBatch5Lessons(),
  ...createBatch6Lessons(),
  ...createBatch7Lessons(),
  ...createBatch8Lessons()
 ];
}
