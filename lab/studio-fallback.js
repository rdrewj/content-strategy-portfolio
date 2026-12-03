// These starting points only cover known synthetic Studio briefs. Do not
// infer a product state from a keyword or reuse any part of the rejected draft.
const account={
  key:'write headline and intro copy for account summary for a financial website',
  output:'## Account summary\n\nAn overview of your account.',
  review:['Confirm which account details appear on this page before naming them.'],
  rules:[['LANG-001','1.0']],
  components:['Pages','Account balances'],domains:['Account balances'],intents:[]
};
const fourPages={
  key:'write engaging headlines and intro copy for account summary, money transfer, watchlist, and positions pages for a financial website',
  output:'## Account summary\n\nAn overview of your account.\n\n## Money transfer\n\nInformation about money transfers.\n\n## Watchlist\n\nAn overview of your watchlist.\n\n## Positions\n\nAn overview of your positions.',
  review:['Confirm the information shown and actions available on each page before naming them.'],
  rules:[['LANG-001','1.0']],
  components:['Pages'],domains:[],intents:[]
};
const transferError={
  key:'write an error message for a transfer that could not be completed. the recovery path is unknown',
  output:'We couldn’t complete your transfer.',
  review:['Confirm a recovery path before adding any next step.'],
  rules:[['COMP-003','1.0']],
  components:['Errors','Transfers'],domains:['Money movement'],intents:['Transfer funds']
};
const drafts=[account,fourPages,transferError];

export function selectVettedDraft(input,context,knowledge){
  const key=input.toLowerCase().trim().replace(/\s+/g,' ').replace(/\.$/,'');
  const draft=drafts.find(candidate=>candidate.key===key);
  if(!draft||Object.entries(context).some(([field,value])=>value&&!draft[field]?.includes(value)))return null;
  // When a reviewed rule changes or isn't applicable, leave the original
  // verification error in place rather than replacing it with an uncited draft.
  if(!draft.rules.every(([id,version])=>knowledge.some(record=>record.id===id&&record.version===version)))return null;
  return {output:draft.output,review:draft.review,citations:draft.rules.map(([id])=>id)};
}
