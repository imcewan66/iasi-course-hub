import React from 'react';
import WebScreen from '../components/WebScreen';
import { config } from '../config';

export default function BookScreen({ route }) {
  const rest = (route && route.params && route.params.rest) || '';
  return <WebScreen url={config.bookingUrl} title="Book a Session" initialPath={rest} />;
}
