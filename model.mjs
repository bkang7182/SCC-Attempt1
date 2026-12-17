/** Compare nine measured crack-growth rates with physics and gradient boosting.
 * Run the comparison with node model.mjs or check the equations with --test.
 * Equations and constants come from Peng, Kwon and Shoji (2004).
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const ROOT = path.dirname(fileURLToPath(import.meta.url));

// Table 3 lists the constants in millimeters, grams, seconds and MPa. K uses meters.
export const P = Object.freeze({M:55.38,z:2.67,i0:0.001,ef:0.0008,
  E:206000,b:5.46,rho:0.00786,F:96500,t0:0.2,sy:196,n:4.1,k:0.11});
export function loadData() {
  const [header,...lines] = fs.readFileSync(path.join(ROOT,'data.csv'),'utf8').trim().split(/\r?\n/);
  const names = header.split(',');
  return lines.map((line, index) => {
    const fields = line.split(',');
    const rowNumber = index + 2;
    if (fields.length !== names.length) {
      throw Error(`data.csv row ${rowNumber}: expected ${names.length} fields, found ${fields.length}`);
    }
    return Object.fromEntries(names.map((name, i) => {
      const value = fields[i].trim();
      if (!value) throw Error(`data.csv row ${rowNumber}: missing ${name}`);
      if (name === 'group') return [name, value];
      const number = Number(value);
      if (!Number.isFinite(number)) throw Error(`data.csv row ${rowNumber}: invalid ${name}`);
      return [name, number];
    }));
  });
}
function positive(x,name) {if(!Number.isFinite(x)||x<=0) throw Error(`${name} must be positive and finite`);}
function checkM(m) {if(!Number.isFinite(m)||m<=0||m>=1) throw Error('Require 0 < m < 1');}
export function coefficient(m) {
  checkM(m);
  // Equation 1 gives the growth rate in mm/s once the strain rate is known.
  return P.M*P.i0/(P.z*P.rho*P.F*(1-m))*Math.pow(P.t0/P.ef,m);
}
export function empiricalRate(K,m) {
  positive(K,'K');
  // Equation 2 estimates the local strain rate for stainless steel at 288 °C and moderate K.
  return coefficient(m)*Math.pow(4.1e-14*K**4,m);
}
export function shojiFixedK(K,m,r0_um) {
  positive(K,'K'); positive(r0_um,'r0'); checkM(m);
  // At fixed K the loading-rate term in equation 6 drops out. Constant load can still change K.
  // Convert the plastic-zone radius from meters to millimeters so the log uses a ratio of lengths.
  const r0=r0_um/1000, Rp_mm=1000*P.k*(K/P.sy)**2;
  if(Rp_mm<=r0) throw Error('Shoji log domain requires Rp > r0');
  const B=P.b*P.sy*P.n/(P.E*(P.n-1))*Math.pow(Math.log(Rp_mm/r0),1/(P.n-1))/r0;
  // Use the growing-crack solution. A stationary crack also satisfies this equation.
  return Math.exp((Math.log(coefficient(m))+m*Math.log(B))/(1-m));
}

// Each tree makes a single split to explain some of the remaining log error.
// These training settings control how much nine observations can influence the fit.
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
export function fitBoost(X,y,{rounds=30,learningRate=0.05,minLeaf=2}={}) {
  assert.equal(X.length,y.length); assert.ok(X.length>=2*minLeaf);
  const intercept=mean(y), pred=y.map(()=>intercept), trees=[];
  for(let iter=0;iter<rounds;iter++) {
    const residual=y.map((v,i)=>v-pred[i]); let best=null;
    for(let j=0;j<X[0].length;j++) {
      const values=[...new Set(X.map(x=>x[j]))].sort((a,b)=>a-b);
      for(let k=0;k<values.length-1;k++) {
        const split=(values[k]+values[k+1])/2;
        const L=[],R=[];
        X.forEach((x,i)=>(x[j]<=split?L:R).push(i));
        if(L.length<minLeaf||R.length<minLeaf) continue;
        const left=mean(L.map(i=>residual[i])),right=mean(R.map(i=>residual[i]));
        const loss=L.reduce((s,i)=>s+(residual[i]-left)**2,0)+R.reduce((s,i)=>s+(residual[i]-right)**2,0);
        if(best===null||loss<best.loss) best={j,split,left,right,loss};
      }
    }
    if(best===null) break;
    trees.push(best); X.forEach((x,i)=>pred[i]+=learningRate*(x[best.j]<=best.split?best.left:best.right));
  }
  return {intercept,learningRate,trees};
}
export function predictBoost(model,x) {
  return model.intercept+model.learningRate*model.trees.reduce((s,t)=>s+(x[t.j]<=t.split?t.left:t.right),0);
}
export function features(r) {
  for (const field of ['m','conductivity_uS_cm','Ecorr_low_mV_SHE','Ecorr_high_mV_SHE']) {
    if (!Number.isFinite(r[field])) throw new Error(field + ' must be finite');
  }
  return [r.m,r.conductivity_uS_cm,(r.Ecorr_low_mV_SHE+r.Ecorr_high_mV_SHE)/2];
}
export function train(rows) {
  // Learn the log of the multiplier needed to bring the physical rate up or down to the measurement.
  const residuals = rows.map(row => {
    positive(row.CGR_mm_s, `Case ${row.case} CGR_mm_s`);
    return Math.log(row.CGR_mm_s / empiricalRate(31, row.m));
  });
  return fitBoost(rows.map(features), residuals);
}
export function hybridRate(model,row,K=31) {
  // Every measured case started at K = 31.
  if(K!==31) throw Error('AI layer supported only at reported K = 31 MPa sqrt(m)');
  return empiricalRate(K,row.m)*Math.exp(predictBoost(model,features(row)));
}
function metrics(actual,pred) {
  const e=actual.map((v,i)=>Math.log10(pred[i]/v));
  const rmse=Math.sqrt(mean(e.map(x=>x*x)));
  return {n:actual.length,RMSE_log10:rmse,geometric_error_factor:10**rmse,
    MAE_mm_s:mean(actual.map((v,i)=>Math.abs(pred[i]-v)))};
}
export function validate(rows,grouped) {
  // Keep matching gas mixtures together so a closely related case cannot supply its own benchmark.
  const keys=[...new Set(rows.map(r=>grouped?r.group:r.case))],out=[];
  for(const key of keys) {
    const test=rows.filter(r=>(grouped?r.group:r.case)===key);
    const trainRows=rows.filter(r=>(grouped?r.group:r.case)!==key);
    const model=train(trainRows);
    // The booster starts at the training mean log residual before adding any trees.
    const constantMultiplier = Math.exp(model.intercept);
    for(const r of test) out.push({case:r.case,held_out_group:r.group,measured:r.CGR_mm_s,
      physics:empiricalRate(31,r.m),constant_corrected:empiricalRate(31,r.m)*constantMultiplier,
      hybrid:hybridRate(model,r),training_cases:trainRows.map(t=>t.case).join('|')});
  }
  out.sort((a,b)=>a.case-b.case);
  return {predictions:out,metrics:Object.fromEntries(['physics','constant_corrected','hybrid']
    .map(k=>[k,metrics(out.map(r=>r.measured),out.map(r=>r[k]))]))};
}
function csv(rows) {
  const keys=Object.keys(rows[0]); return keys.join(',')+'\n'+rows.map(r=>keys.map(k=>r[k]).join(',')).join('\n')+'\n';
}
function runTests() {
  const data=loadData(); assert.equal(data.length,9);
  assert.equal(data[0].CGR_mm_s,1.2e-8); assert.equal(data[8].m,0.70);
  assert.throws(()=>coefficient(1)); assert.throws(()=>empiricalRate(-1,.8));
  assert.throws(()=>shojiFixedK(.01,.8,3));
  for(const r of data) {
    const v=empiricalRate(31,r.m),strain=4.1e-14*31**4;
    assert.ok(v>0&&Number.isFinite(v));
    assert.ok(Math.abs(empiricalRate(62,r.m)/v-2**(4*r.m))<1e-10);
    assert.ok(strain*P.t0/P.ef<1,'rupture interval must exceed t0');
    for(const r0 of [2.5,3]) {
      const rate=shojiFixedK(31,r.m,r0),rmm=r0/1000;
      const B=P.b*P.sy*P.n/(P.E*(P.n-1))*Math.log(1000*P.k*(31/P.sy)**2/rmm)**(1/(P.n-1))/rmm;
      assert.ok(Math.abs(coefficient(r.m)*(B*rate)**r.m/rate-1)<1e-10,'implicit equation residual');
    }
  }
  assert.throws(()=>features({...data[0],Ecorr_low_mV_SHE:NaN}), /Ecorr_low_mV_SHE/);
  for (const rate of [0, -1, NaN, Infinity]) {
    const invalid = [{...data[0], CGR_mm_s: rate}, ...data.slice(1)];
    assert.throws(() => train(invalid), /Case 1 CGR_mm_s must be positive and finite/);
  }
  const simple=fitBoost([[0],[1],[2],[3]],[2,2,2,2]);
  assert.equal(predictBoost(simple,[2]),2);
  const baseline = validate(data, true).predictions;
  for (const group of new Set(data.map(row => row.group))) {
    const changed = data.map(row => row.group === group
      ? {...row, CGR_mm_s: row.CGR_mm_s * 100}
      : row);
    const predictions = new Map(validate(changed, true).predictions.map(row => [row.case, row]));
    for (const original of baseline.filter(row => row.held_out_group === group)) {
      const updated = predictions.get(original.case);
      assert.equal(updated.measured, original.measured * 100);
      for (const field of ['hybrid', 'constant_corrected']) {
        assert.equal(updated[field], original[field],
          `Case ${original.case}: held-out group ${group} influenced ${field}`);
      }
    }
  }
  assert.throws(()=>hybridRate(train(data),data[0],40));
  console.log('All checks passed for the data, growth equations, fitted correction and held-out predictions.');
}
function main() {
  if(process.argv.includes('--test')) return runTests();
  const rows=loadData(),model=train(rows),loo=validate(rows,false),grouped=validate(rows,true);
  const out=path.join(ROOT,'results');fs.mkdirSync(out,{recursive:true});
  const comparisons=rows.map(r=>({case:r.case,measured_mm_s:r.CGR_mm_s,
    empirical_physics_mm_s:empiricalRate(31,r.m),
    shoji_fixedK_r2_5_mm_s:shojiFixedK(31,r.m,2.5),shoji_fixedK_r3_mm_s:shojiFixedK(31,r.m,3),
    hybrid_training_fit_mm_s:hybridRate(model,r)}));
  fs.writeFileSync(path.join(out,'case_comparison.csv'),csv(comparisons));
  fs.writeFileSync(path.join(out,'leave_one_case_out.csv'),csv(loo.predictions));
  fs.writeFileSync(path.join(out,'leave_one_gas_group_out.csv'),csv(grouped.predictions));
  fs.writeFileSync(path.join(out,'metrics.json'),JSON.stringify({leave_one_case_out:loo.metrics,leave_one_gas_group_out:grouped.metrics},null,2));
  fs.writeFileSync(path.join(out,'trained_residual_booster.json'),JSON.stringify(model,null,2));
  // Figure 2 shows this K range. Evaluate the equation at regular intervals to see its sensitivity.
  const sweep=[]; for(const r of rows) for(let K=10;K<=50;K++) sweep.push({case:r.case,K_MPa_sqrt_m:K,
    physics_mm_s:empiricalRate(K,r.m),kind:'model_evaluation_not_observation'});
  fs.writeFileSync(path.join(out,'K_sensitivity.csv'),csv(sweep));
  // Project each rate forward for 100 hours under steady conditions.
  const trajectories=[];
  for (const rates of comparisons) {
    for (let hours = 0; hours <= 100; hours += 5) {
      trajectories.push({
        case: rates.case,
        hours,
        delta_a_physics_mm: rates.empirical_physics_mm_s * hours * 3600,
        delta_a_hybrid_training_fit_mm: rates.hybrid_training_fit_mm_s * hours * 3600,
        delta_a_measured_rate_projection_mm: rates.measured_mm_s * hours * 3600,
        kind: 'constant_rate_projection_not_measured_history',
      });
    }
  }
  fs.writeFileSync(path.join(out,'constant_rate_projections.csv'),csv(trajectories));
  console.log(JSON.stringify(grouped.metrics,null,2));
  console.log('Results are in results/. Open leave_one_gas_group_out.csv to compare predictions with measurements.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) main();
