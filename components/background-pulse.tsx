interface BackgroundPulseProps {
    width: number;
    height: number;
    className?: string;
  }
  
const BackgroundPulse: React.FC<BackgroundPulseProps> = ({ width, height, className }) => (
    <div
      className={`absolute -translate-x-1/2 pointer-events-none
        bg-[radial-gradient(circle,rgba(254,19,156,0.5)_0%,rgba(199,28,184,0.35)_10%,rgba(140,20,130,0.2)_30%,transparent_60%)] 
        dark:bg-[radial-gradient(circle,rgba(254,19,156,0.5)_0%,rgba(199,28,184,0.3)_20%,rgba(140,20,130,0.15)_40%,transparent_60%)] ${className || ''}`}
      style={{ width: `${width}px`, height: `${height}px` }}
    />
  );

export default BackgroundPulse
