import React, { useState } from 'react';
import { Smartphone } from 'lucide-react';
import ComingSoonModal from './ComingSoonModal';

const DownloadApp = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <section className="panel relative overflow-hidden p-5">
        <div className="screentone pointer-events-none absolute inset-0 opacity-70" aria-hidden />
        <div className="relative">
          <Smartphone className="mb-3 h-5 w-5 text-primary" aria-hidden />
          <h2 className="mb-1 font-sans text-base font-bold">MoonMovement for phones</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Follow threads and reply to founders on the go.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="text-sm font-bold text-primary underline-offset-4 hover:underline"
          >
            About the app
          </button>
        </div>
      </section>
      <ComingSoonModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
};

export default DownloadApp;
