
import test from "node:test";
import assert from "node:assert/strict";

import {
  calculateOptimization,
  calculateModelCost,
  getTopRecommendations,
} from "../src/engine.ts";

function createWorkload(overrides = {}) {
  return {
    id: 1,
    name: "Test AI Workload",
    provider: "OpenAI",
    model: "GPT-4.1",
    requests: 1000,
    input: 1000,
    output: 1000,
    quality: "High accuracy required",
    repeatedPrefix: 0,
    batchShare: 0,
    ...overrides,
  };
}

test("calculates normal GPT-4.1 monthly cost correctly", () => {
  const result = calculateModelCost(createWorkload());

  assert.ok(result);
  assert.equal(result.cost, 10);
  assert.equal(result.cacheSavings, 0);
  assert.equal(result.batchSavings, 0);
});

test("calculates cache savings correctly", () => {
  const result = calculateModelCost(
    createWorkload({
      output: 0,
      repeatedPrefix: 50,
    })
  );

  assert.ok(result);
  assert.equal(result.cacheSavings, 0.75);
  assert.equal(result.cost, 1.25);
});

test("calculates batch savings correctly", () => {
  const result = calculateModelCost(
    createWorkload({
      batchShare: 50,
    })
  );

  assert.ok(result);
  assert.equal(result.batchSavings, 2.5);
  assert.equal(result.cost, 7.5);
});

test("does not double-count cache and batch savings", () => {
  const result = calculateModelCost(
    createWorkload({
      repeatedPrefix: 50,
      batchShare: 50,
    })
  );

  assert.ok(result);
  assert.equal(result.cacheSavings, 0.75);
  assert.equal(result.batchSavings, 2.25);
  assert.equal(result.cost, 7);

  assert.equal(
    result.cacheSavings + result.batchSavings,
    3
  );

  assert.equal(10 - result.cost, 3);
});

test("returns null for an unsupported model", () => {
  const workload = createWorkload({
    model: "Unknown Model",
  });

  assert.equal(calculateModelCost(workload), null);
  assert.equal(calculateOptimization(workload), null);
});

test("clamps repeated prefix above 100 percent", () => {
  const result = calculateModelCost(
    createWorkload({
      output: 0,
      repeatedPrefix: 150,
    })
  );

  assert.ok(result);
  assert.equal(result.cacheSavings, 1.5);
  assert.equal(result.cost, 0.5);
});

test("returns at most three sorted recommendations", () => {
  const recommendations = getTopRecommendations(
    createWorkload({
      quality: "Cheapest that works",
    })
  );

  assert.ok(recommendations.length <= 3);

  for (let i = 1; i < recommendations.length; i++) {
    assert.ok(
      recommendations[i - 1].monthlyCost <=
      recommendations[i].monthlyCost
    );
  }
});
