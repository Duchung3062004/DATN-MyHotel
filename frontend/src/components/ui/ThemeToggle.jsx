
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styled from 'styled-components';
import { getTheme, toggleTheme } from '../../store/slices/uiSlice';
// import { useTranslation } from 'react-i18next';

const sizeScaleMap = {
  1: 0.75,
  2: 0.88,
  3: 1,
  4: 1.15
}

const normalizeSize = (size) => {
  if (!Number.isFinite(size)) return 3
  return Math.min(4, Math.max(1, Math.round(size)))
}

const ThemeToggle = ({ size = 3 }) => {

  // const { t } = useTranslation()
  const dispatch = useDispatch()
  const theme = useSelector(getTheme)
  const normalizedSize = normalizeSize(size)
  const scale = sizeScaleMap[normalizedSize]

  const handleThemeToggle = () => {
    dispatch(toggleTheme())
  }

  return (
    <StyledWrapper className='flex' $scale={scale}>
      <label className="switch">
        <span className="sun"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g fill="#ffd43b"><circle r={5} cy={12} cx={12} /><path d="m21 13h-1a1 1 0 0 1 0-2h1a1 1 0 0 1 0 2zm-17 0h-1a1 1 0 0 1 0-2h1a1 1 0 0 1 0 2zm13.66-5.66a1 1 0 0 1 -.66-.29 1 1 0 0 1 0-1.41l.71-.71a1 1 0 1 1 1.41 1.41l-.71.71a1 1 0 0 1 -.75.29zm-12.02 12.02a1 1 0 0 1 -.71-.29 1 1 0 0 1 0-1.41l.71-.66a1 1 0 0 1 1.41 1.41l-.71.71a1 1 0 0 1 -.7.24zm6.36-14.36a1 1 0 0 1 -1-1v-1a1 1 0 0 1 2 0v1a1 1 0 0 1 -1 1zm0 17a1 1 0 0 1 -1-1v-1a1 1 0 0 1 2 0v1a1 1 0 0 1 -1 1zm-5.66-14.66a1 1 0 0 1 -.7-.29l-.71-.71a1 1 0 0 1 1.41-1.41l.71.71a1 1 0 0 1 0 1.41 1 1 0 0 1 -.71.29zm12.02 12.02a1 1 0 0 1 -.7-.29l-.66-.71a1 1 0 0 1 1.36-1.36l.71.71a1 1 0 0 1 0 1.41 1 1 0 0 1 -.71.24z" /></g></svg></span>
        <span className="moon"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><path d="m223.5 32c-123.5 0-223.5 100.3-223.5 224s100 224 223.5 224c60.6 0 115.5-24.2 155.8-63.4 5-4.9 6.3-12.5 3.1-18.7s-10.1-9.7-17-8.5c-9.8 1.7-19.8 2.6-30.1 2.6-96.9 0-175.5-78.8-175.5-176 0-65.8 36-123.1 89.3-153.3 6.1-3.5 9.2-10.5 7.7-17.3s-7.3-11.9-14.3-12.5c-6.3-.5-12.6-.8-19-.8z" /></svg></span>
        <input type="checkbox" className="input" checked={theme === 'dark'} onChange={handleThemeToggle} />
        <span className="slider" />
      </label>
    </StyledWrapper>
  );
}

const StyledWrapper = styled.div`
  .switch {
    font-size: calc(17px * ${({ $scale }) => $scale});
    position: relative;
    display: inline-block;
    width: calc(64px * ${({ $scale }) => $scale});
    height: calc(34px * ${({ $scale }) => $scale});
  }

  .switch input {
    opacity: 0;
    width: 0;
    height: 0;
  }

  .slider {
    position: absolute;
    cursor: pointer;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: #73C0FC;
    transition: .4s;
    border-radius: calc(30px * ${({ $scale }) => $scale});
  }

  .slider:before {
    position: absolute;
    content: "";
    height: calc(30px * ${({ $scale }) => $scale});
    width: calc(30px * ${({ $scale }) => $scale});
    border-radius: calc(20px * ${({ $scale }) => $scale});
    left: calc(2px * ${({ $scale }) => $scale});
    bottom: calc(2px * ${({ $scale }) => $scale});
    z-index: 2;
    background-color: #e8e8e8;
    transition: .4s;
  }

  .sun svg {
    position: absolute;
    top: calc(6px * ${({ $scale }) => $scale});
    left: calc(36px * ${({ $scale }) => $scale});
    z-index: 1;
    width: calc(24px * ${({ $scale }) => $scale});
    height: calc(24px * ${({ $scale }) => $scale});
  }

  .moon svg {
    fill: #73C0FC;
    position: absolute;
    top: calc(5px * ${({ $scale }) => $scale});
    left: calc(5px * ${({ $scale }) => $scale});
    z-index: 1;
    width: calc(24px * ${({ $scale }) => $scale});
    height: calc(24px * ${({ $scale }) => $scale});
  }

  /* .switch:hover */.sun svg {
    animation: rotate 15s linear infinite;
  }

  @keyframes rotate {

    0% {
      transform: rotate(0);
    }

    100% {
      transform: rotate(360deg);
    }
  }

  /* .switch:hover */.moon svg {
    animation: tilt 5s linear infinite;
  }

  @keyframes tilt {

    0% {
      transform: rotate(0deg);
    }

    25% {
      transform: rotate(-10deg);
    }

    75% {
      transform: rotate(10deg);
    }

    100% {
      transform: rotate(0deg);
    }
  }

  .input:checked + .slider {
    background-color: #183153;
  }

  .input:focus + .slider {
    box-shadow: 0 0 1px #183153;
  }

  .input:checked + .slider:before {
    transform: translateX(calc(30px * ${({ $scale }) => $scale}));
  }`;

export default ThemeToggle;
