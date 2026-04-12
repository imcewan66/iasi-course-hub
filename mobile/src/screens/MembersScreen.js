import React from 'react';
import WebScreen from '../components/WebScreen';
import { config } from '../config';

export default function MembersScreen() {
  return <WebScreen url={config.membersUrl} title="Members Area" />;
}
