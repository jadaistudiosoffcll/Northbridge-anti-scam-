import React, { useState, useEffect } from 'react';
import { Joyride } from 'react-joyride';
import { useAppStore } from '../store';

const JoyrideComponent = Joyride as any;

export default function OnboardingTour() {
  const { user } = useAppStore();
  const [run, setRun] = useState(false);

  useEffect(() => {
    if (!user) {
      setRun(false);
      return;
    }

    // Check if user has already completed the tour
    const tourCompleted = localStorage.getItem(`nb_tour_completed_${user.id}`);
    if (!tourCompleted) {
      // Small timeout to let elements render before starting the tour
      const timer = setTimeout(() => {
        setRun(true);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [user]);

  useEffect(() => {
    // Listen for manual tour trigger
    const handleStartTour = () => {
      setRun(true);
    };

    window.addEventListener('start-onboarding-tour', handleStartTour);
    return () => {
      window.removeEventListener('start-onboarding-tour', handleStartTour);
    };
  }, []);

  const handleJoyrideCallback = (data: any) => {
    const { status } = data;
    const finishedStatuses: string[] = ['finished', 'skipped'];

    if (finishedStatuses.includes(status)) {
      setRun(false);
      if (user) {
        localStorage.setItem(`nb_tour_completed_${user.id}`, 'true');
      }
    }
  };

  const steps: any[] = [
    {
      target: 'body',
      placement: 'center',
      title: '👋 Welcome to Northbridge Intelligence!',
      content: 'Welcome to your sandbox portal! Let\'s take a 1-minute guided tour of the key dashboard features to help you navigate anti-scam capabilities, secure your contracts, and handle payments safely.',
      locale: { skip: <strong aria-label="skip">SKIP TOUR</strong> }
    },
    {
      target: '[id*="tour-nav-marketplace"], [id*="tour-nav-mobile-marketplace"]',
      placement: 'bottom',
      title: '🔍 Vetted Services Marketplace',
      content: 'This directory lists verified, certified specialists in digital forensics, legal advisory, and fraud incident reporting. Select a capability to audit potential scams, trace fraudulent wire routes, or compile evidence.',
    },
    {
      target: '[id*="tour-nav-bookings"], [id*="tour-nav-mobile-bookings"]',
      placement: 'bottom',
      title: '💼 Case Contracts & Escrow Ledger',
      content: 'Once you book an expert, your smart contract is logged here. This contains your private Settlement Workroom, fully audit-logged messaging, file sharing, and direct escrow status controls.',
    },
    {
      target: '#tour-wallet-widget',
      placement: 'bottom',
      title: '💳 Secure Escrow Wallet',
      content: 'Your transaction hub. When you book a specialist, your credits are safely held in the Northbridge Escrow Vault. Funds are only disbursed once you inspect and approve their completed forensic proof. Click "+ Fund" to acquire free sandbox test credits!',
    }
  ];

  if (!user || !run || !JoyrideComponent) return null;

  return (
    <JoyrideComponent
      callback={handleJoyrideCallback}
      continuous
      hideCloseButton
      run={run}
      scrollToFirstStep
      showProgress
      showSkipButton
      steps={steps}
      styles={{
        options: {
          arrowColor: '#0a1a2f',
          backgroundColor: '#0a1a2f',
          overlayColor: 'rgba(2, 8, 19, 0.85)',
          primaryColor: '#14b8a6', // Teal color
          textColor: '#f1f5f9',
          zIndex: 10000,
        },
        tooltip: {
          borderRadius: '16px',
          border: '1px solid rgba(20, 184, 166, 0.25)',
          padding: '24px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)',
          maxWidth: '380px',
          textAlign: 'left',
        },
        tooltipTitle: {
          fontSize: '15px',
          fontWeight: 'bold',
          color: '#ffffff',
          marginBottom: '10px',
          fontFamily: 'system-ui, sans-serif',
        },
        tooltipContent: {
          fontSize: '12.5px',
          color: '#cbd5e1',
          lineHeight: '1.6',
          fontFamily: 'system-ui, sans-serif',
        },
        buttonNext: {
          backgroundColor: 'linear-gradient(to right, #0d3b66, #1A7A7A)',
          borderRadius: '8px',
          color: '#ffffff',
          fontFamily: 'monospace',
          textTransform: 'uppercase',
          fontSize: '10px',
          fontWeight: 'bold',
          letterSpacing: '0.05em',
          padding: '10px 18px',
          border: '1px solid rgba(20, 184, 166, 0.4)',
        },
        buttonBack: {
          color: '#94a3b8',
          fontFamily: 'monospace',
          textTransform: 'uppercase',
          fontSize: '10px',
          fontWeight: 'bold',
          letterSpacing: '0.05em',
          marginRight: '12px',
        },
        buttonSkip: {
          color: '#f43f5e',
          fontFamily: 'monospace',
          textTransform: 'uppercase',
          fontSize: '10px',
          fontWeight: 'bold',
          letterSpacing: '0.05em',
        }
      } as any}
    />
  );
}
