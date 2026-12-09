import assert from "node:assert/strict";
import { test } from "node:test";
import { extractPromptVariables, substitutePromptVariables } from "../src/lib/promptVariables.ts";

test("extractPromptVariables preserves unique first-appearance order across multiple prompt fields", () => {
  const systemPrompt = "Review {{ language }} code for {{service_name}}. Prioritize {{ language }} best practices.";
  const userPrompt = "Target repo: {{repo.name-1}}, service: {{service_name}}, format: {{output_format}}.";

  assert.deepEqual(extractPromptVariables(systemPrompt, null, undefined, "", userPrompt), ["language", "service_name", "repo.name-1", "output_format"]);
});

test("extractPromptVariables trims inner whitespace inside placeholders", () => {
  const text = "Hello {{  user_name\t}}, deploy {{ \nenv-prod }} to {{ region.us_1  }}.";
  assert.deepEqual(extractPromptVariables(text), ["user_name", "env-prod", "region.us_1"]);
});

test("extractPromptVariables rejects invalid or malformed placeholders", () => {
  assert.deepEqual(extractPromptVariables("{{}} {{   }} {single} {{has space}} {{foo$bar}} {{a/b}} {{x+y}}"), []);
});

test("substitutePromptVariables replaces populated variables and preserves empty or missing ones", () => {
  const template = "Lang={{ language }}, Service={{service_name}}, Missing={{missing_var}}, Empty={{  empty_var  }}.";
  const output = substitutePromptVariables(template, {
    language: "TypeScript",
    service_name: "billing-worker",
    empty_var: "",
    missing_var: undefined,
  });

  assert.equal(output, "Lang=TypeScript, Service=billing-worker, Missing={{missing_var}}, Empty={{  empty_var  }}.");
});

test("substitutePromptVariables treats special String.replace patterns literally and ignores prototype keys", () => {
  const template = "Price: {{price}}, Ref: {{ref}}, Proto: {{toString}} {{constructor}}";
  const output = substitutePromptVariables(template, {
    price: "$$100 $& $1 $' $`",
    ref: "$&/patch",
  });

  assert.equal(output, "Price: $$100 $& $1 $' $`, Ref: $&/patch, Proto: {{toString}} {{constructor}}");
  assert.equal(substitutePromptVariables("", { price: "10" }), "");
});
