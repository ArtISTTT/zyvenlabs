/**
 * The data inside the product previews: a demo product built from old Java libraries, with real
 * public advisories (CVE ids, affected versions, CVSS scores and CISA KEV membership are as
 * published). No customer data, no invented companies. The decisions and confidence values are
 * illustrative, and the previews say "Demo".
 */
export type DemoState = 'review' | 'affected' | 'auto-closed' | 'reviewed';
export type Severity = 'critical' | 'high' | 'medium' | 'low';

export interface DemoFinding {
  id: string;
  title: string;
  component: string;
  version: string;
  severity: Severity;
  cvss: number;
  kev?: boolean;
  state: DemoState;
  /** Model confidence for the decision, 0 to 1. Null while it waits for a person. */
  confidence: number | null;
  /** Shown in the deadline column. */
  due?: string;
}

export const demoProduct = { name: 'Demo — old Java libraries', version: '1.4.2' };

export const queue: DemoFinding[] = [
  {
    id: 'CVE-2021-44228',
    title: 'Log4Shell: JNDI lookup in log messages',
    component: 'log4j-core',
    version: '2.14.1',
    severity: 'critical',
    cvss: 10.0,
    kev: true,
    state: 'review',
    confidence: null,
    due: '23:41:07',
  },
  {
    id: 'CVE-2020-36518',
    title: 'Deeply nested JSON exhausts the stack',
    component: 'jackson-databind',
    version: '2.9.10.8',
    severity: 'high',
    cvss: 7.5,
    state: 'affected',
    confidence: 0.91,
  },
  {
    id: 'CVE-2022-1471',
    title: 'Constructor deserialisation runs code',
    component: 'snakeyaml',
    version: '1.30',
    severity: 'high',
    cvss: 8.3,
    state: 'review',
    confidence: 0.62,
  },
  {
    id: 'CVE-2022-25857',
    title: 'Nested collections cause denial of service',
    component: 'snakeyaml',
    version: '1.30',
    severity: 'high',
    cvss: 7.5,
    state: 'auto-closed',
    confidence: 0.96,
  },
  {
    id: 'CVE-2020-13956',
    title: 'Malformed request URIs are misrouted',
    component: 'httpclient',
    version: '4.5.12',
    severity: 'medium',
    cvss: 5.3,
    state: 'auto-closed',
    confidence: 0.95,
  },
  {
    id: 'CVE-2022-42889',
    title: 'Text4Shell: interpolation runs scripts',
    component: 'commons-text',
    version: '1.9',
    severity: 'critical',
    cvss: 9.8,
    state: 'reviewed',
    confidence: 0.71,
  },
];

export const stateLabel: Record<DemoState, string> = {
  review: 'Needs review',
  affected: 'Affected',
  'auto-closed': 'Not affected · auto-closed',
  reviewed: 'Not affected · reviewed',
};

/** The finding card: Log4Shell, the three questions the model answers, and the outcome. */
export const findingCard = {
  id: 'CVE-2021-44228',
  component: 'log4j-core',
  version: '2.14.1',
  answers: [
    {
      q: 'Is it the same component?',
      a: 'Yes. org.apache.logging.log4j:log4j-core 2.14.1 is in the 2.0-beta9 to 2.14.1 range.',
      confidence: 0.98,
    },
    {
      q: 'Is the vulnerable code used?',
      a: 'Yes. The service logs request headers through Logger.info, and message lookups are on by default in 2.14.1.',
      confidence: 0.91,
    },
    {
      q: 'Can it be exploited here?',
      a: 'Likely. The service is reachable from the network and can make outbound LDAP connections.',
      confidence: 0.86,
    },
  ],
  outcome: {
    state: 'Affected',
    vex: 'exploitable',
    response: 'Update to 2.17.1',
    note: 'On the CISA KEV list, so it waits for a person, with a 24-hour deadline.',
  },
};

/** The VEX snippet: one entry of a CycloneDX 1.6 VEX document, in the shape the app exports. */
export const vexSnippet = `{
  "bomFormat": "CycloneDX",
  "specVersion": "1.6",
  "vulnerabilities": [{
    "id": "CVE-2022-25857",
    "ratings": [{ "score": 7.5, "method": "CVSSv31" }],
    "analysis": {
      "state": "not_affected",
      "justification": "code_not_reachable",
      "detail": "Parses only the signed config bundle."
    },
    "affects": [
      { "ref": "pkg:maven/org.yaml/snakeyaml@1.30" }
    ],
    "properties": [
      { "name": "zyven:decidedBy", "value": "model" }
    ]
  }]
}`;
