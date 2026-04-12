import React from 'react';
import WebScreen from '../components/WebScreen';
import { config } from '../config';

export default function BookScreen() {
  return <WebScreen url={config.bookingUrl} title="Book a Session" />;
}
