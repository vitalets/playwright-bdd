import { createBdd } from 'playwright-bdd';

const { Given } = createBdd();

Given('{int} configurações', ({}) => {});
Given('3 {word}', ({}) => {});
Given('3 configurações', ({}) => {});
Given(/^3 configurações$/, ({}) => {});
