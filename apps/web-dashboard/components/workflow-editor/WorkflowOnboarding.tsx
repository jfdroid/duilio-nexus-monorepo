'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { STATUS } from 'react-joyride';
import type { Step, CallBackProps } from 'react-joyride';

// Dynamically import Joyride to avoid SSR hydration issues
const Joyride = dynamic(() => import('react-joyride').then((mod) => mod.default), {
  ssr: false,
});

const steps: Step[] = [
  {
    target: '[data-tour="node-panel"]',
    content: (
      <div>
        <h3 className="font-bold mb-2">📦 Painel de Blocos</h3>
        <p>Este é o painel onde você encontra todos os blocos disponíveis para criar seu workflow.</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Clique em qualquer botão para adicionar um bloco ao canvas.
        </p>
      </div>
    ),
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="start-node"]',
    content: (
      <div>
        <h3 className="font-bold mb-2">🟢 Bloco Início</h3>
        <p>Todo workflow precisa começar com um bloco &quot;Início&quot;.</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Clique neste botão para adicionar o ponto de partida do seu workflow.
        </p>
      </div>
    ),
    placement: 'right',
  },
  {
    target: '[data-tour="http-node"]',
    content: (
      <div>
        <h3 className="font-bold mb-2">🔵 Requisição Web</h3>
        <p>Use este bloco para fazer chamadas HTTP (GET, POST, etc.) para APIs ou sites.</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Exemplo: buscar dados de uma API, enviar informações para um servidor.
        </p>
      </div>
    ),
    placement: 'right',
  },
  {
    target: '[data-tour="llm-node"]',
    content: (
      <div>
        <h3 className="font-bold mb-2">🟣 Inteligência Artificial</h3>
        <p>Processe dados usando IA local (Ollama).</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Exemplo: analisar textos, gerar respostas, classificar informações.
        </p>
      </div>
    ),
    placement: 'right',
  },
  {
    target: '[data-tour="workflow-canvas"]',
    content: (
      <div>
        <h3 className="font-bold mb-2">🎨 Canvas do Workflow</h3>
        <p>Esta é a área onde você constrói seu workflow visualmente.</p>
        <ul className="mt-2 text-sm space-y-1 list-disc list-inside">
          <li>Arraste os blocos para reposicioná-los</li>
          <li>Conecte os blocos arrastando dos círculos nas bordas</li>
          <li>Use os controles no canto inferior direito para navegar</li>
        </ul>
      </div>
    ),
    placement: 'center',
  },
];

interface WorkflowOnboardingProps {
  run: boolean;
  onComplete?: () => void;
}

export function WorkflowOnboarding({ run, onComplete }: WorkflowOnboardingProps) {
  const [isRunning, setIsRunning] = useState(run);

  useEffect(() => {
    setIsRunning(run);
  }, [run]);

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status } = data;

    if (status === STATUS.FINISHED || status === STATUS.SKIPPED) {
      setIsRunning(false);
      // Save to localStorage that user has seen the tutorial
      localStorage.setItem('workflow-onboarding-seen', 'true');
      onComplete?.();
    }
  };

  if (!isRunning) return null;

  return (
    <Joyride
      steps={steps}
      run={isRunning}
      continuous
      showProgress
      showSkipButton
      callback={handleJoyrideCallback}
      styles={{
        options: {
          primaryColor: '#3b82f6',
          zIndex: 10000,
        },
        tooltip: {
          borderRadius: 8,
        },
        buttonNext: {
          backgroundColor: '#3b82f6',
          borderRadius: 6,
        },
        buttonBack: {
          color: '#6b7280',
        },
      }}
      locale={{
        back: 'Voltar',
        close: 'Fechar',
        last: 'Finalizar',
        next: 'Próximo',
        skip: 'Pular Tutorial',
      }}
    />
  );
}

// Hook to check if user has seen onboarding
export function useWorkflowOnboarding() {
  const [shouldShow, setShouldShow] = useState(false);

  useEffect(() => {
    const hasSeen = localStorage.getItem('workflow-onboarding-seen');
    setShouldShow(!hasSeen);
  }, []);

  return shouldShow;
}
