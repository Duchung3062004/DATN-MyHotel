import React from 'react';
import styled from 'styled-components';

const BtnTemplateGradient = ({ text, onClick, size = 2 }) => {
    return (
        <StyledWrapper size={size}>
            <button type="button" className="btn" onClick={onClick}>
                <strong>{text}</strong>
                <div id="container-stars">
                    <div id="stars" />
                </div>
                <div id="glow">
                    <div className="circle" />
                    <div className="circle" />
                </div>
            </button>
        </StyledWrapper>
    );
}

const getSizeStyles = (size) => {
    switch (size) {
        case 1: // Small
            return {
                width: '9rem',
                height: '2.2rem',
                fontSize: '10px',
                glowWidth: '8rem',
                letterSpacing: '3px'
            };
        case 2: // Medium (default)
            return {
                width: '11rem',
                height: '2.6rem',
                fontSize: '11px',
                glowWidth: '10rem',
                letterSpacing: '4px'
            };
        case 3: // Large
            return {
                width: '13rem',
                height: '3rem',
                fontSize: '12px',
                glowWidth: '12rem',
                letterSpacing: '5px'
            };
        default:
            return {
                width: '11rem',
                height: '2.6rem',
                fontSize: '11px',
                glowWidth: '10rem',
                letterSpacing: '4px'
            };
    }
};

const StyledWrapper = styled.div`
  display: inline-flex;
  align-items: center;
  
  .btn {
    display: flex;
    justify-content: center;
    align-items: center;
    width: ${props => getSizeStyles(props.size).width};
    min-width: ${props => getSizeStyles(props.size).width};
    max-width: ${props => getSizeStyles(props.size).width};
    overflow: hidden;
    height: ${props => getSizeStyles(props.size).height};
    min-height: ${props => getSizeStyles(props.size).height};
    max-height: ${props => getSizeStyles(props.size).height};
    background-size: 300% 300%;
    cursor: pointer;
    backdrop-filter: blur(1rem);
    border-radius: 5rem;
    transition: 0.5s;
    animation: gradient_301 5s ease infinite;
    border: double 4px transparent;
    background-image: linear-gradient(#212121, #212121),
      linear-gradient(
        137.48deg,
        #ffdb3b 10%,
        #fe53bb 45%,
        #8f51ea 67%,
        #0044ff 87%
      );
    background-origin: border-box;
    background-clip: content-box, border-box;
  }

  #container-stars {
    position: absolute;
    z-index: -1;
    width: 100%;
    height: 100%;
    overflow: hidden;
    transition: 0.5s;
    backdrop-filter: blur(1rem);
    border-radius: 5rem;
  }

  strong {
    z-index: 2;
    font-family: "Avalors Personal Use";
    font-size: ${props => getSizeStyles(props.size).fontSize};
    letter-spacing: ${props => getSizeStyles(props.size).letterSpacing};
    color: #ffffff;
    text-shadow: 0 0 4px white;
    white-space: nowrap;
  }

  #glow {
    position: absolute;
    display: flex;
    width: ${props => getSizeStyles(props.size).glowWidth};
  }

  .circle {
    width: 100%;
    height: 30px;
    filter: blur(2rem);
    animation: pulse_3011 4s infinite;
    z-index: -1;
  }

  .circle:nth-of-type(1) {
    background: rgba(254, 83, 186, 0.636);
  }

  .circle:nth-of-type(2) {
    background: rgba(142, 81, 234, 0.704);
  }

  .btn:hover #container-stars {
    z-index: 1;
    background-color: #212121;
  }

  .btn:hover {
    transform: scale(1.1);
  }

  .btn:active {
    border: double 4px #fe53bb;
    background-origin: border-box;
    background-clip: content-box, border-box;
    animation: none;
  }

  .btn:active .circle {
    background: #fe53bb;
  }

  #stars {
    position: relative;
    background: transparent;
    width: 200rem;
    height: 200rem;
  }

  #stars::after {
    content: "";
    position: absolute;
    top: -10rem;
    left: -100rem;
    width: 100%;
    height: 100%;
    animation: animStarRotate 90s linear infinite;
  }

  #stars::after {
    background-image: radial-gradient(#ffffff 1px, transparent 1%);
    background-size: 50px 50px;
  }

  #stars::before {
    content: "";
    position: absolute;
    top: 0;
    left: -50%;
    width: 170%;
    height: 500%;
    animation: animStar 60s linear infinite;
  }

  #stars::before {
    background-image: radial-gradient(#ffffff 1px, transparent 1%);
    background-size: 50px 50px;
    opacity: 0.5;
  }

  @keyframes animStar {
    from {
      transform: translateY(0);
    }

    to {
      transform: translateY(-135rem);
    }
  }

  @keyframes animStarRotate {
    from {
      transform: rotate(360deg);
    }

    to {
      transform: rotate(0);
    }
  }

  @keyframes gradient_301 {
    0% {
      background-position: 0% 50%;
    }

    50% {
      background-position: 100% 50%;
    }

    100% {
      background-position: 0% 50%;
    }
  }

  @keyframes pulse_3011 {
    0% {
      transform: scale(0.75);
      box-shadow: 0 0 0 0 rgba(0, 0, 0, 0.7);
    }

    70% {
      transform: scale(1);
      box-shadow: 0 0 0 10px rgba(0, 0, 0, 0);
    }

    100% {
      transform: scale(0.75);
      box-shadow: 0 0 0 0 rgba(0, 0, 0, 0);
    }
  }`;

export default BtnTemplateGradient;
