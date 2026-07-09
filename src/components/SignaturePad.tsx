import React, { useRef, useState, useEffect } from "react";

interface SignaturePadProps {
  label: string;
  value: string; // Base64 signature image
  onChange: (signatureDataUrl: string) => void;
}

export const SignaturePad: React.FC<SignaturePadProps> = ({ label, value, onChange }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSigned, setHasSigned] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Lock body scroll when signature modal is open
  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isModalOpen]);

  // Set up canvas context line styles
  const getContext = (): CanvasRenderingContext2D | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.strokeStyle = "#052f5f"; // Deep blue ink matching ASIM TELECOM
    ctx.lineWidth = 3.0; // Slightly thicker for mobile drawing visibility
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    return ctx;
  };

  // Coordinates helper with scaling support to handle responsive canvas dimensions
  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    let clientX = 0;
    let clientY = 0;
    
    if ("touches" in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  // Start drawing
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const ctx = getContext();
    if (!ctx) return;
    
    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  // Draw
  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    
    const ctx = getContext();
    if (!ctx) return;
    
    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasSigned(true);
  };

  // Stop drawing
  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
  };

  // Clear signature pad inside the modal
  const clearModalCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSigned(false);
  };

  // Save drawing as Base64 image
  const handleSave = () => {
    const canvas = canvasRef.current;
    if (canvas && hasSigned) {
      const dataUrl = canvas.toDataURL("image/png");
      onChange(dataUrl);
      setIsModalOpen(false);
    }
  };

  // Close modal without saving
  const handleClose = () => {
    setIsModalOpen(false);
  };

  return (
    <div className="form-group" style={{ marginBottom: "15px" }}>
      <label style={{ display: "block", marginBottom: "6px", fontWeight: 600 }}>
        {label}
      </label>
      
      {value ? (
        // Preview layout when signature exists
        <div 
          style={{ 
            border: "1px solid var(--border-editor)", 
            borderRadius: "8px", 
            padding: "10px",
            background: "#ffffff",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "10px",
            position: "relative"
          }}
        >
          <div style={{ height: "60px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <img 
              src={value} 
              alt={`${label} Preview`} 
              style={{ 
                maxHeight: "60px", 
                maxWidth: "100%", 
                objectFit: "contain",
                display: "block" 
              }} 
            />
          </div>
          <div style={{ display: "flex", width: "100%", gap: "8px" }}>
            <button 
              type="button" 
              onClick={() => onChange("")}
              style={{ 
                flex: 1,
                padding: "8px 12px",
                border: "1px solid rgba(239, 68, 68, 0.2)",
                background: "rgba(239, 68, 68, 0.05)",
                color: "var(--danger-color)",
                borderRadius: "6px",
                fontSize: "0.75rem",
                fontWeight: "500",
                cursor: "pointer",
                textAlign: "center"
              }}
            >
              Clear
            </button>
            <button 
              type="button" 
              onClick={() => setIsModalOpen(true)}
              style={{ 
                flex: 1,
                padding: "8px 12px",
                border: "1px solid var(--border-editor)",
                background: "rgba(59, 130, 246, 0.1)",
                color: "var(--accent-color)",
                borderRadius: "6px",
                fontSize: "0.75rem",
                fontWeight: "500",
                cursor: "pointer",
                textAlign: "center"
              }}
            >
              Draw Again
            </button>
          </div>
        </div>
      ) : (
        // Button trigger layout when no signature exists
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          style={{
            width: "100%",
            height: "80px",
            border: "2px dashed var(--border-editor)",
            borderRadius: "8px",
            background: "rgba(19, 25, 36, 0.3)",
            color: "var(--text-editor-muted)",
            fontSize: "0.85rem",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            cursor: "pointer",
            transition: "all 0.2s"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "var(--accent-color)";
            e.currentTarget.style.color = "var(--text-editor-main)";
            e.currentTarget.style.background = "rgba(59, 130, 246, 0.05)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "var(--border-editor)";
            e.currentTarget.style.color = "var(--text-editor-muted)";
            e.currentTarget.style.background = "rgba(19, 25, 36, 0.3)";
          }}
        >
          {/* Custom SVG Stylus Icon */}
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
          <span>Draw {label}</span>
        </button>
      )}

      {/* Signature Modal (Breadbox Overlay) */}
      {isModalOpen && (
        <div 
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(6, 9, 15, 0.85)",
            backdropFilter: "blur(6px)",
            zIndex: 10000,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
            boxSizing: "border-box"
          }}
          onClick={handleClose}
        >
          <div 
            style={{
              backgroundColor: "var(--bg-card)",
              border: "1px solid var(--border-editor)",
              borderRadius: "12px",
              width: "100%",
              maxWidth: "500px",
              padding: "20px",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.4)",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              boxSizing: "border-box"
            }}
            onClick={(e) => e.stopPropagation()} // Prevent modal closure when clicking inside content card
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ 
                fontFamily: "var(--font-outfit)", 
                fontSize: "1.1rem", 
                fontWeight: 600, 
                color: "var(--text-editor-main)",
                margin: 0
              }}>
                Draw {label}
              </h3>
              <button 
                type="button" 
                onClick={handleClose}
                style={{ 
                  background: "transparent", 
                  border: "none", 
                  color: "var(--text-editor-muted)", 
                  fontSize: "1.2rem", 
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "4px"
                }}
              >
                ✕
              </button>
            </div>

            <div 
              style={{ 
                border: "1px solid var(--border-editor)", 
                borderRadius: "8px", 
                overflow: "hidden",
                background: "#ffffff",
                height: "220px",
                position: "relative",
                width: "100%"
              }}
            >
              <canvas
                ref={canvasRef}
                width={500}
                height={220}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
                onTouchCancel={stopDrawing}
                style={{ 
                  width: "100%", 
                  height: "100%", 
                  cursor: "crosshair",
                  display: "block",
                  touchAction: "none" // Prevents mobile touch gestures from scrolling the background
                }}
              />
              {!hasSigned && (
                <div 
                  style={{ 
                    position: "absolute", 
                    top: 0, 
                    left: 0, 
                    width: "100%", 
                    height: "100%", 
                    display: "flex", 
                    alignItems: "center", 
                    justifyContent: "center", 
                    pointerEvents: "none",
                    color: "#a1a1aa",
                    fontSize: "0.85rem"
                  }}
                >
                  Draw signature here (mouse or touch)
                </div>
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", marginTop: "4px" }}>
              <button 
                type="button" 
                onClick={clearModalCanvas}
                style={{ 
                  background: "rgba(239, 68, 68, 0.1)", 
                  border: "1px solid rgba(239, 68, 68, 0.2)", 
                  color: "var(--danger-color)", 
                  fontSize: "0.85rem",
                  padding: "8px 16px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontWeight: "500"
                }}
              >
                Clear
              </button>
              
              <div style={{ display: "flex", gap: "10px" }}>
                <button 
                  type="button" 
                  onClick={handleClose}
                  style={{ 
                    background: "transparent", 
                    border: "1px solid var(--border-editor)", 
                    color: "var(--text-editor-muted)", 
                    fontSize: "0.85rem",
                    padding: "8px 16px",
                    borderRadius: "6px",
                    cursor: "pointer"
                  }}
                >
                  Close
                </button>
                <button 
                  type="button" 
                  onClick={handleSave}
                  disabled={!hasSigned}
                  style={{ 
                    background: hasSigned ? "var(--accent-color)" : "var(--border-editor)", 
                    border: "none", 
                    color: hasSigned ? "#ffffff" : "var(--text-editor-muted)", 
                    fontSize: "0.85rem",
                    padding: "8px 20px",
                    borderRadius: "6px",
                    cursor: hasSigned ? "pointer" : "not-allowed",
                    fontWeight: "600"
                  }}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default SignaturePad;
