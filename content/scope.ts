import type { Rich } from './types';

/**
 * The "Are you in scope?" check on the home page. Runs in the browser; nothing is sent anywhere.
 *
 * `results` is keyed by the three answers in order, 1 for yes and 0 for no. All eight
 * combinations are written out on purpose: there is no generic fallback.
 */
export const scope = {
  title: 'Are you in scope?',
  note: 'Three questions. It runs in your browser and nothing is sent anywhere.',
  questions: [
    'You sell a physical product with firmware, or software people install, into the EU.',
    'You invoice businesses in Germany, France or Belgium.',
    'Your billing runs on Stripe, Paddle, Lemon Squeezy, Chargebee or your own code.',
  ],
  resultLabel: 'Result',
  logicLabel: 'All eight outcomes as plain text',
} as const;

export type ScopeKey = '000' | '100' | '010' | '001' | '110' | '101' | '011' | '111';

const CRA = 'the CRA applies to you from December 2027, and the reporting duty already does';

/**
 * The mandates bind companies established in the country, not everyone who sells into it.
 * Every outcome with a yes on question 2 says so and points at the country sections.
 */
const ESTABLISHED =
  'The mandates bind companies established in those countries. If you only sell into them from abroad, read [the country sections](/e-invoicing#germany) first.';

export const results: Record<ScopeKey, { answers: string; text: Rich }> = {
  '000': {
    answers: 'No on all three',
    text: 'No on all three: neither regulation reaches you. The CRA leaves pure SaaS alone, and the e-invoicing mandates cover invoices to businesses in Germany, France and Belgium. You can close this tab.',
  },
  '100': {
    answers: 'Yes on 1',
    text: `Yes on 1: ${CRA}. E-invoicing is not your problem.`,
  },
  '010': {
    answers: 'Yes on 2',
    text: `Yes on 2: the e-invoicing mandates cover your invoices. Your billing is not on the tools we listed, so ask your vendor which of XRechnung, ZUGFeRD, Factur-X and Peppol it produces, and from when. ${ESTABLISHED} The CRA does not apply to you.`,
  },
  '001': {
    answers: 'Yes on 3',
    text: 'Yes on 3: your billing tool does not produce structured e-invoices, and today nothing requires it to. That changes the day you invoice a business in Germany, France or Belgium. The CRA does not apply to you.',
  },
  '110': {
    answers: 'Yes on 1 and 2',
    text: `Yes on 1: ${CRA}. Yes on 2: your invoices will need a structured format, so ask your billing vendor which of XRechnung, ZUGFeRD, Factur-X and Peppol it produces, and from when. ${ESTABLISHED}`,
  },
  '101': {
    answers: 'Yes on 1 and 3',
    text: `Yes on 1: ${CRA}. Yes on 3: your billing tool does not produce structured e-invoices, but nothing requires them until you invoice a business in Germany, France or Belgium.`,
  },
  '011': {
    answers: 'Yes on 2 and 3',
    text: `Yes on 2 and 3: your invoices will need a structured format your billing tool doesn’t produce today. ${ESTABLISHED} The CRA does not apply to you.`,
  },
  '111': {
    answers: 'Yes on all three',
    text: `Yes on 1: ${CRA}. Yes on 2 and 3: your invoices will need a structured format your billing tool doesn’t produce today. ${ESTABLISHED}`,
  },
};
