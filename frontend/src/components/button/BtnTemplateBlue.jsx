import React from 'react';
import styled from 'styled-components';

const BtnTemplateBlue = ({ text, onClick, size = 2 }) => {
    return (
        <StyledWrapper size={size}>
            <button className="btn-donate" onClick={onClick}>{text}</button>
        </StyledWrapper>
    );
}

const getSizeStyles = (size) => {
    switch (size) {
        case 1: // Small
            return {
                padding: '0.5em 1em',
                minWidth: '90px',
                minHeight: '32px',
                fontSize: '0.875rem'
            };
        case 2: // Medium (default)
            return {
                padding: '0.7em 1.2em',
                minWidth: '110px',
                minHeight: '38px',
                fontSize: '0.95rem'
            };
        case 3: // Large
            return {
                padding: '0.9em 1.4em',
                minWidth: '130px',
                minHeight: '44px',
                fontSize: '1rem'
            };
        default:
            return {
                padding: '0.7em 1.2em',
                minWidth: '110px',
                minHeight: '38px',
                fontSize: '0.95rem'
            };
    }
};

const StyledWrapper = styled.div`
  display: inline-flex;
  align-items: center;
  
  .btn-donate {
    --clr-font-main: hsla(0 0% 20% / 100);
    --btn-bg-1: hsla(194 100% 69% / 1);
    --btn-bg-2: hsla(217 100% 56% / 1);
    --btn-bg-color: hsla(360 100% 100% / 1);
    --radii: 0.5em;
    cursor: pointer;
    padding: ${props => getSizeStyles(props.size).padding};
    min-width: ${props => getSizeStyles(props.size).minWidth};
    min-height: ${props => getSizeStyles(props.size).minHeight};
    max-height: ${props => getSizeStyles(props.size).minHeight};
    height: auto;
    font-size: ${props => getSizeStyles(props.size).fontSize};
    font-weight: 500;
    transition: 0.8s;
    background-size: 280% auto;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    white-space: nowrap;
    background-image: linear-gradient(
      325deg,
      var(--btn-bg-2) 0%,
      var(--btn-bg-1) 55%,
      var(--btn-bg-2) 90%
    );
    border: none;
    border-radius: var(--radii);
    color: var(--btn-bg-color);
    box-shadow:
      0px 0px 20px rgba(71, 184, 255, 0.5),
      0px 5px 5px -1px rgba(58, 125, 233, 0.25),
      inset 4px 4px 8px rgba(175, 230, 255, 0.5),
      inset -4px -4px 8px rgba(19, 95, 216, 0.35);
  }

  .btn-donate:hover {
    background-position: right top;
  }

  .btn-donate:is(:focus, :focus-visible, :active) {
    outline: none;
    box-shadow:
      0 0 0 3px var(--btn-bg-color),
      0 0 0 6px var(--btn-bg-2);
  }

  @media (prefers-reduced-motion: reduce) {
    .btn-donate {
      transition: linear;
    }
  }`;

export default BtnTemplateBlue;
