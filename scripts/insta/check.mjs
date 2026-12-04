#!/usr/bin/env node
/** Confirms the Instagram connection on Render works (account + publish permission). Never prints the token. */
import { backend } from './api.mjs';
const r = await backend('/api/automation/insta-check', {});
console.log('[insta] check:', JSON.stringify(r));
if (!r.ok) process.exit(1);
