import type { ColumnType } from '../types';

export const HEADER_KEYWORDS: Record<ColumnType, string[]> = {
  company: [
    'company', 'client', 'vendor', 'supplier', 'customer', 'business',
    'organization', 'organisation', 'firm', 'corp', 'entity', 'partner',
    'merchant', 'brand', 'publisher', 'advertiser', 'agency',
    'account', 'parent account', 'parent company', 'employer',
  ],
  financial: [
    'revenue', 'amount', 'total', 'price', 'cost', 'fee', 'budget',
    'profit', 'loss', 'margin', 'income', 'expense', 'salary', 'wage',
    'payment', 'invoice', 'balance', 'debit', 'credit', 'net', 'gross',
    'ebitda', 'arpu', 'mrr', 'arr', 'ltv', 'cac', 'roas', 'cpm', 'cpc',
    'p&l', 'pnl', 'spend', 'turnover',
  ],
  url: [
    'url', 'website', 'link', 'site', 'domain', 'homepage', 'web',
    'endpoint', 'uri',
  ],
  email: [
    'email', 'e-mail', 'mail', 'contact email', 'email address',
  ],
  person: [
    'name', 'contact', 'person', 'representative', 'rep', 'manager',
    'owner', 'director', 'ceo', 'cfo', 'lead', 'assignee', 'responsible',
    'first name', 'last name', 'full name', 'firstname', 'lastname',
    'created by', 'modified by', 'updated by', 'last modified by',
    'assigned to', 'reported by', 'reports to',
    'approver', 'reviewer', 'requester', 'submitted by',
    'sales rep', 'account executive', 'account manager',
  ],
  address: [
    'address', 'street', 'city', 'state', 'zip', 'postal', 'location',
    'hq', 'headquarters', 'office address', 'billing address',
    'shipping address', 'mailing address',
  ],
  phone: [
    'phone', 'tel', 'telephone', 'mobile', 'cell', 'fax', 'contact number',
    'phone number',
  ],
  composite: [
    'opportunity', 'deal', 'project name', 'campaign', 'initiative',
    'engagement', 'proposal', 'contract name',
  ],
  freetext: [
    'description', 'notes', 'comments', 'next steps', 'remarks',
    'summary', 'details', 'memo', 'narrative', 'feedback',
    'action items', 'follow up', 'follow-up', 'reason', 'justification',
    'background', 'overview', 'update', 'log', 'history',
  ],
};

export const DATA_PATTERNS: Record<ColumnType, RegExp[]> = {
  email: [
    /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  ],
  url: [
    /^https?:\/\//i,
    /^www\./i,
    /\.(com|org|net|io|co|biz|info)\b/i,
  ],
  phone: [
    /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]{7,}$/,
    /^\(\d{3}\)\s?\d{3}[-.]?\d{4}$/,
    /^\+\d{1,3}\s?\d{4,}/,
  ],
  financial: [
    /^[$\u20AC\u00A3\u00A5]\s?[\d,]+\.?\d*$/,
    /^[\d,]+\.?\d*\s?[$\u20AC\u00A3\u00A5]$/,
    /^-?[\d,]{1,3}(,\d{3})*(\.\d{1,2})?$/,
  ],
  company: [
    /\b(Inc|LLC|Ltd|Corp|Co|GmbH|AG|SA|SRL|PLC|LP|LLP|Group|Holdings)\b\.?$/i,
    /\b(Industries|Solutions|Technologies|Services|Enterprises|Partners|Associates|Consulting)\b/i,
  ],
  person: [
    /^[A-Z][a-z]+\s[A-Z][a-z]+$/,             // John Smith
    /^[A-Z][a-z]+\s[A-Z]\.\s?[A-Z][a-z]+$/,   // John M. Smith
    /^[A-Z][a-z]+\s[A-Z][a-z]+\s[A-Z][a-z]+$/, // John Michael Smith
    /^[A-Z][a-z]+,\s?[A-Z][a-z]+$/,            // Smith, John
  ],
  address: [
    /^\d{1,5}\s[A-Z]/,
    /\b(Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Way|Court|Ct|Suite|Ste|Floor|Fl)\b/i,
    /\b\d{5}(-\d{4})?\b/,
  ],
  composite: [
    /^.+\s[-|:]\s.+$/,
    /^.+\s[-|]\s/,
  ],
  freetext: [
    /\b(call|email|meet|discuss|follow up|schedule|contact|reach out|send|review)\b/i,
    /[.!?]\s+[A-Z]/,
    /\b(the|with|about|regarding|for|and|but|this|that|will|should)\b/i,
  ],
};

export const COMPANY_SUFFIXES = [
  'Inc', 'LLC', 'Ltd', 'Corp', 'Co', 'GmbH', 'AG', 'SA', 'SRL', 'PLC',
  'LP', 'LLP', 'Group', 'Holdings',
];

export const CATEGORICAL_KEYWORDS: string[] = [
  'type', 'stage', 'status', 'priority', 'category', 'source',
  'rating', 'grade', 'tier', 'level', 'phase', 'state',
  'classification', 'segment', 'region', 'industry', 'vertical',
  'lead source', 'deal stage', 'pipeline', 'forecast category',
  'win/loss', 'currency', 'country', 'role',
];
