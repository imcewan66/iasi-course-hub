import React from 'react';
import WebScreen from '../components/WebScreen';
import { config } from '../config';

export default function MembersScreen({ route }) {
  const rest = (route && route.params && route.params.rest) || '';
  return <WebScreen url={config.membersUrl} title="Members Area" initialPath={rest} />;
}
