import { createBdd } from 'playwright-bdd';
import { trackMatchCalls } from '../track-match-calls';

const { Given } = createBdd();

trackMatchCalls();

Given('abro as configurações {string}', ({}) => {});
Given('abro as configurações de férias', ({}) => {});
Given('fecho as configurações', ({}) => {});
// No literal prefix: indexed by the accented word "lançamentos".
Given('{int} lançamentos', ({}) => {});
// No literal prefix and no long word: compared with every step.
Given('{int} itens', ({}) => {});

Given('set {int} for setting0001', ({}) => {});
Given('set {int} for setting0002', ({}) => {});
Given('set {int} for setting0003', ({}) => {});
