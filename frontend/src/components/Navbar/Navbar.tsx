import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';

export default function Navbar() {
  const { authenticated, login, logout, hasRole } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const [prevLocation, setPrevLocation] = useState(location);

  const toggleMenu = () => setIsOpen(!isOpen);

  if (location !== prevLocation) {
    setPrevLocation(location);
    setIsOpen(false);
  }

  return (
    <header className="sticky top-0 z-[100] h-[60px] flex items-center justify-between px-5 md:px-10 bg-[#080815]/85 backdrop-blur-[20px] border-b border-white/5">
      <Link
        to="/"
        className="font-[Inter] font-extrabold text-lg tracking-[-0.5px] bg-gradient-to-br from-white via-indigo-300 to-purple-400 bg-clip-text text-transparent no-underline z-[102]"
      >
        ChaO(p)s
      </Link>

      {!authenticated ? (
        <button
          onClick={login}
          className="ml-auto w-auto font-[Inter] font-semibold text-[13px] px-[18px] py-[7px] rounded-[-10px] md:rounded-[10px] cursor-pointer transition-opacity duration-200 hover:opacity-80 bg-gradient-to-br from-indigo-500 to-violet-500 text-white border-none"
        >
          Log In
        </button>
      ) : (
        <>
          <button
            className={`md:hidden flex flex-col justify-between w-6 h-[18px] bg-transparent border-none cursor-pointer p-0 z-[101] relative`}
            onClick={toggleMenu}
            aria-label="Toggle Navigation"
          >
            <span
              className={`block w-6 h-[2px] bg-white rounded-full transition-all duration-300 origin-[1px] ${
                isOpen ? 'rotate-45' : ''
              }`}
            />
            <span
              className={`block w-6 h-[2px] bg-white rounded-full transition-all duration-300 ${
                isOpen ? 'opacity-0 translate-x-5' : ''
              }`}
            />
            <span
              className={`block w-6 h-[2px] bg-white rounded-full transition-all duration-300 origin-[1px] ${
                isOpen ? '-rotate-45' : ''
              }`}
            />
          </button>

          <div
            className={`fixed top-0 right-0 w-[250px] h-screen bg-[#0f0f1e]/98 backdrop-blur-[20px] border-l border-white/5 flex flex-col justify-start pt-[80px] transition-transform duration-300 ease-in-out shadow-[-5px_0_15px_rgba(0,0,0,0.5)] z-[100] md:static md:w-auto md:h-auto md:bg-transparent md:backdrop-blur-none md:border-none md:flex-row md:justify-between md:flex-1 md:pt-0 md:shadow-none md:transform-none ${
              isOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'
            }`}
          >
            <nav className="flex flex-col items-center gap-5 w-full md:flex-row md:w-auto md:gap-1 md:ml-8">
              {hasRole(['viewer']) && (
                <Link
                  to="/dashboard"
                  className="font-[Inter] font-medium text-[16px] md:text-[13px] text-gray-400 no-underline py-2.5 md:py-[5px] md:px-[14px] w-full md:w-auto text-center rounded-lg border border-transparent transition-all duration-200 hover:bg-white/5 hover:text-gray-200"
                >
                  Dashboard
                </Link>
              )}
              {hasRole(['viewer']) && (
                <Link
                  to="/experiments"
                  className="font-[Inter] font-medium text-[16px] md:text-[13px] text-gray-400 no-underline py-2.5 md:py-[5px] md:px-[14px] w-full md:w-auto text-center rounded-lg border border-transparent transition-all duration-200 hover:bg-white/5 hover:text-gray-200"
                >
                  Attacks
                </Link>
              )}
              {hasRole(['attacker']) && (
                <Link
                  to="/start-attack"
                  className="font-[Inter] font-medium text-[16px] md:text-[13px] text-gray-400 no-underline py-2.5 md:py-[5px] md:px-[14px] w-full md:w-auto text-center rounded-lg border border-transparent transition-all duration-200 hover:bg-white/5 hover:text-gray-200"
                >
                  Start Attack
                </Link>
              )}
              {hasRole(['admin']) && (
                <Link
                  to="/mock-page"
                  className="font-[Inter] font-medium text-[16px] md:text-[13px] text-gray-400 no-underline py-2.5 md:py-[5px] md:px-[14px] w-full md:w-auto text-center rounded-lg border border-transparent transition-all duration-200 hover:bg-white/5 hover:text-gray-200"
                >
                  API Testing
                </Link>
              )}
            </nav>

            <div className="flex items-center justify-center w-full mt-[30px] md:mt-0 md:w-auto">
              <button
                onClick={logout}
                className="font-[Inter] font-semibold text-[15px] md:text-[13px] px-6 py-2.5 md:px-[18px] md:py-[7px] w-[80%] md:w-auto rounded-[10px] border-none cursor-pointer transition-opacity duration-200 hover:opacity-80 bg-red-500/15 text-red-300"
              >
                Log Out
              </button>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
