import React, { useEffect, useState } from 'react';
import { Button, Alert, Card } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';
import { FaHome, FaRedo, FaInfoCircle, FaArrowLeft, FaBug } from 'react-icons/fa';
import styled from 'styled-components';

const GenericError = ({
  errorCode = 'Error',
  title = 'Something went wrong',
  description = 'An unexpected error occurred. Please try again.',
  showBackButton = true,
  customActions = null
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [errorDetails, setErrorDetails] = useState(null);

  useEffect(() => {
    // Animation entrance
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Get error details from location state if available
    const historyState = window.history?.state;
    const routeState = historyState?.usr || historyState;
    if (routeState?.error) {
      setErrorDetails(routeState.error);
    }
  }, []);

  const handleGoHome = () => {
    window.location.assign('/');
  };

  const handleReload = () => {
    window.location.reload();
  };

  const handleGoBack = () => {
    // In ErrorBoundary fallback mode, UI can stay stuck even when URL changes.
    // Force a reload after back navigation so the target route is rendered.
    const currentHref = window.location.href;
    const fallbackTimer = window.setTimeout(() => {
      if (window.location.href !== currentHref) {
        window.location.reload();
      } else if (document.referrer && document.referrer.startsWith(window.location.origin)) {
        window.location.assign(document.referrer);
      } else {
        window.location.assign('/');
      }
    }, 180);

    const handlePopState = () => {
      window.clearTimeout(fallbackTimer);
      window.removeEventListener('popstate', handlePopState);
      window.location.reload();
    };

    window.addEventListener('popstate', handlePopState, { once: true });
    window.history.back();
  };

  const handleReportBug = () => {
    // Implement bug reporting functionality
    console.log('Report bug clicked');
    // You can open a modal, redirect to contact form, etc.
  };

  const getErrorIcon = () => {
    switch (errorCode) {
      case '403':
        return '🚫';
      case '401':
        return '🔒';
      case '400':
        return '⚠️';
      case '503':
        return '🔧';
      default:
        return '❌';
    }
  };

  const getErrorColor = () => {
    switch (errorCode) {
      case '403':
        return '#d69e2e';
      case '401':
        return '#e53e3e';
      case '400':
        return '#ed8936';
      case '503':
        return '#805ad5';
      default:
        return '#667eea';
    }
  };

  const getErrorSuggestions = () => {
    switch (errorCode) {
      case '403':
        return [
          'Check if you have the required permissions',
          'Contact your administrator for access',
          'Verify your account status'
        ];
      case '401':
        return [
          'Please log in to continue',
          'Check your credentials',
          'Try refreshing your session'
        ];
      case '400':
        return [
          'Verify the information you entered',
          'Check the URL format',
          'Clear your browser cache'
        ];
      case '503':
        return [
          'Service is temporarily unavailable',
          'Try again in a few minutes',
          'Check our status page for updates'
        ];
      default:
        return [
          'Try refreshing the page',
          'Check your internet connection',
          'Contact support if the problem persists'
        ];
    }
  };

  return (
    <ErrorContainer className={isVisible ? 'visible' : ''}>
      <div className="error-content">
        {/* Main Error Display */}
        <div className="error-main">
          <div className="error-icon">
            <div className="icon-container" style={{ color: getErrorColor() }}>
              <span className="error-emoji">{getErrorIcon()}</span>
              <div className="error-code"> <span className='text-white'>{errorCode}</span></div>
            </div>
          </div>

          <h1 className="error-title">{title}</h1>
          <p className="error-description">{description}</p>
        </div>

        {/* Error Details Alert */}
        {errorDetails && (
          <div className="error-details-alert">
            <Alert
              message="Error Details"
              description={
                <div className="error-details-content">
                  <p><strong>Message:</strong> {errorDetails.message}</p>
                  {errorDetails.stack && (
                    <details className="stack-trace">
                      <summary>Stack Trace</summary>
                      <pre>{errorDetails.stack}</pre>
                    </details>
                  )}
                </div>
              }
              type="error"
              showIcon
              icon={<FaBug />}
              className="error-alert"
            />
          </div>
        )}

        {/* Suggestions */}
        <div className="suggestions-section">
          <h3 className="suggestions-title">
            <InfoCircleOutlined /> Suggestions to resolve this issue:
          </h3>
          <div className="suggestions-list">
            {getErrorSuggestions().map((suggestion, index) => (
              <div key={index} className="suggestion-item">
                <span className="suggestion-bullet">•</span>
                <span className="suggestion-text">{suggestion}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="action-buttons">
          {showBackButton && (
            <Button
              size="large"
              icon={<FaArrowLeft />}
              onClick={handleGoBack}
              className="action-btn back-btn"
            >
              Go Back
            </Button>
          )}

          <Button
            type="primary"
            size="large"
            icon={<FaHome />}
            onClick={handleGoHome}
            className="action-btn home-btn"
          >
            Go Home
          </Button>

          <Button
            size="large"
            icon={<FaRedo />}
            onClick={handleReload}
            className="action-btn reload-btn"
          >
            Reload Page
          </Button>
        </div>

        {/* Custom Actions */}
        {customActions && (
          <div className="custom-actions">
            {customActions}
          </div>
        )}

        {/* Additional Help */}
        <div className="additional-help">
          <Card className="help-card">
            <div className="help-header">
              <FaInfoCircle className="help-icon" />
              <h4>Need more help?</h4>
            </div>
            <div className="help-content">
              <p>If you continue to experience issues, our support team is here to help.</p>
              <div className="help-buttons">
                <Button
                  type="link"
                  onClick={() => window.location.assign('/contact')}
                  className="help-link"
                >
                  Contact Support
                </Button>
                <Button
                  type="link"
                  onClick={handleReportBug}
                  className="help-link"
                >
                  Report a Bug
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Animated Background */}
      <div className="animated-background">
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
          <div className="shape shape-4"></div>
        </div>

        <div className="particles">
          <div className="particle particle-1"></div>
          <div className="particle particle-2"></div>
          <div className="particle particle-3"></div>
          <div className="particle particle-4"></div>
          <div className="particle particle-5"></div>
        </div>
      </div>
    </ErrorContainer>
  );
};

const ErrorContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  padding: 2rem;

  &.visible {
    .error-content {
      opacity: 1;
      transform: translateY(0);
    }
    
    .animated-background .floating-shapes .shape {
      opacity: 1;
      transform: translateY(0) rotate(0deg);
    }
    
    .particles .particle {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .error-content {
    background: white;
    border-radius: 24px;
    padding: 3rem;
    text-align: center;
    max-width: 800px;
    width: 100%;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
    opacity: 0;
    transform: translateY(30px);
    transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    z-index: 2;
  }

  .error-main {
    margin-bottom: 2rem;
  }

  .error-icon {
    margin-bottom: 1.5rem;
    
    .icon-container {
      position: relative;
      display: inline-block;
      
      .error-emoji {
        font-size: 6rem;
        display: block;
        margin-bottom: 1rem;
        animation: bounce 2s infinite;
      }
      
      .error-code {
        background: currentColor;
        font-size: 1.5rem;
        font-weight: 900;
        padding: 0.5rem 1.5rem;
        border-radius: 50px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        animation: pulse 2s infinite;
      }
    }
  }

  .error-title {
    font-size: 2.5rem;
    font-weight: 700;
    color: #2d3748;
    margin-bottom: 1rem;
  }

  .error-description {
    font-size: 1.1rem;
    color: #718096;
    line-height: 1.6;
    margin-bottom: 2rem;
  }

  .error-details-alert {
    margin-bottom: 2rem;
    
    .error-alert {
      text-align: left;
      
      .error-details-content {
        .stack-trace {
          margin-top: 1rem;
          
          summary {
            cursor: pointer;
            color: #e53e3e;
            font-weight: 600;
          }
          
          pre {
            background: #f7fafc;
            padding: 1rem;
            border-radius: 8px;
            margin-top: 0.5rem;
            font-size: 0.8rem;
            overflow-x: auto;
            color: #4a5568;
          }
        }
      }
    }
  }

  .suggestions-section {
    margin-bottom: 2rem;
    padding: 1.5rem;
    background: #f7fafc;
    border-radius: 16px;
    border: 1px solid #e2e8f0;
    
    .suggestions-title {
      color: #4a5568;
      margin-bottom: 1rem;
      font-size: 1.1rem;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }
    
    .suggestions-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      
      .suggestion-item {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        justify-content: center;
        
        .suggestion-bullet {
          color: #667eea;
          font-weight: bold;
        }
        
        .suggestion-text {
          color: #718096;
          font-size: 0.9rem;
        }
      }
    }
  }

  .action-buttons {
    display: flex;
    gap: 1rem;
    justify-content: center;
    margin-bottom: 2rem;
    flex-wrap: wrap;
    
    .action-btn {
      min-width: 140px;
      height: 48px;
      border-radius: 50px;
      font-weight: 600;
      font-size: 1rem;
      transition: all 0.3s ease;
      border: none;
      
      &.back-btn {
        background: #e2e8f0;
        color: #4a5568;
        
        &:hover {
          background: #cbd5e0;
          transform: translateY(-2px);
        }
      }
      
      &.home-btn {
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        
        &:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
        }
      }
      
      &.reload-btn {
        background: white;
        color: #667eea;
        border: 2px solid #e2e8f0;
        
        &:hover {
          background: #f7fafc;
          border-color: #667eea;
          transform: translateY(-2px);
        }
      }
    }
  }

  .custom-actions {
    margin-bottom: 2rem;
  }

  .additional-help {
    .help-card {
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      
      .help-header {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 1rem;
        
        .help-icon {
          color: #667eea;
          font-size: 1.2rem;
        }
        
        h4 {
          margin: 0;
          color: #2d3748;
          font-size: 1.1rem;
        }
      }
      
      .help-content {
        text-align: left;
        
        p {
          color: #718096;
          margin: 0 0 1rem 0;
          font-size: 0.9rem;
        }
        
        .help-buttons {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
          
          .help-link {
            padding: 0;
            height: auto;
            color: #667eea;
            font-weight: 500;
            
            &:hover {
              color: #764ba2;
              text-decoration: underline;
            }
          }
        }
      }
    }
  }

  .animated-background {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 1;
    
    .floating-shapes {
      .shape {
        position: absolute;
        opacity: 0;
        transform: translateY(50px) rotate(180deg);
        transition: all 1s cubic-bezier(0.4, 0, 0.2, 1);
        animation: float 10s ease-in-out infinite;
        
        &.shape-1 {
          top: 20%;
          left: 10%;
          width: 40px;
          height: 40px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          border-radius: 50%;
          animation-delay: 0s;
        }
        
        &.shape-2 {
          top: 30%;
          right: 15%;
          width: 30px;
          height: 30px;
          background: linear-gradient(135deg, #e53e3e, #c53030);
          border-radius: 8px;
          animation-delay: 2s;
        }
        
        &.shape-3 {
          bottom: 25%;
          left: 15%;
          width: 35px;
          height: 35px;
          background: linear-gradient(135deg, #d69e2e, #b7791f);
          border-radius: 50%;
          animation-delay: 4s;
        }
        
        &.shape-4 {
          bottom: 35%;
          right: 10%;
          width: 25px;
          height: 25px;
          background: linear-gradient(135deg, #38a169, #2f855a);
          border-radius: 4px;
          animation-delay: 6s;
        }
      }
    }
    
    .particles {
      .particle {
        position: absolute;
        width: 4px;
        height: 4px;
        background: #667eea;
        border-radius: 50%;
        opacity: 0;
        transform: translateY(50px);
        transition: all 1s cubic-bezier(0.4, 0, 0.2, 1);
        animation: particleFloat 8s ease-in-out infinite;
        
        &.particle-1 {
          top: 15%;
          left: 20%;
          animation-delay: 0s;
        }
        
        &.particle-2 {
          top: 45%;
          right: 25%;
          animation-delay: 1s;
        }
        
        &.particle-3 {
          bottom: 15%;
          left: 30%;
          animation-delay: 2s;
        }
        
        &.particle-4 {
          bottom: 45%;
          right: 20%;
          animation-delay: 3s;
        }
        
        &.particle-5 {
          top: 60%;
          left: 50%;
          animation-delay: 4s;
        }
      }
    }
  }

  @keyframes bounce {
    0%, 20%, 50%, 80%, 100% {
      transform: translateY(0);
    }
    40% {
      transform: translateY(-10px);
    }
    60% {
      transform: translateY(-5px);
    }
  }

  @keyframes pulse {
    0% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.05);
    }
    100% {
      transform: scale(1);
    }
  }

  @keyframes float {
    0%, 100% {
      transform: translateY(0px) rotate(0deg);
    }
    50% {
      transform: translateY(-20px) rotate(180deg);
    }
  }

  @keyframes particleFloat {
    0%, 100% {
      transform: translateY(0px);
    }
    50% {
      transform: translateY(-15px);
    }
  }

  @media (max-width: 768px) {
    padding: 1rem;
    
    .error-content {
      padding: 2rem 1.5rem;
    }
    
    .error-icon .icon-container .error-emoji {
      font-size: 4rem;
    }
    
    .error-title {
      font-size: 2rem;
    }
    
    .action-buttons {
      flex-direction: column;
      align-items: center;
      
      .action-btn {
        width: 100%;
        max-width: 280px;
      }
    }
    
    .help-content .help-buttons {
      flex-direction: column;
      align-items: flex-start;
    }
  }
`;

export default GenericError;
