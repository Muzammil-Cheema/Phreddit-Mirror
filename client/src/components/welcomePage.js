import '../stylesheets/createPages.css';

import { useState, useRef }        from 'react';
import axios                       from 'axios';
import { TextBox, SubmitButton }   from './formSubmission.js';
import { usePageContext }          from './pageContext.js';
import { useUserContext } from './userContext.js';



export default function WelcomePage() {
    const { setCurrentPage } = usePageContext();
    const { setUser } = useUserContext();
    const [mode, setMode] = useState(null); // null | 'login' | 'register' | 'guest'
    const validations = [];
  
    // Refs for login form
    const emailLoginRef = useRef();
    const passwordLoginRef = useRef();
    //Refs for register form
    const firstNameRef   = useRef();
    const lastNameRef    = useRef();
    const emailRef       = useRef();
    const displayRef     = useRef();
    const passwordRef    = useRef();
    const confirmRef     = useRef();
  
    // These will get filled by TextBox via addValidation
    let validateEmail, triggerEmailError;
    let validatePass, triggerPassError;
  
    // Called by <SubmitButton> when you click “Submit”
    async function doLogin() {
      // 1) run field‐level sync checks
      let ok = true;
      validations.forEach(({ validateInput, triggerError }) => {
        if (!validateInput()) {
          triggerError();
          ok = false;
        }
      });
      if (!ok) return null;
  
      // 2) server‐side auth
      try {
        const res = await axios.post('http://localhost:8000/auth/login', {
          email:    emailLoginRef.current.value.trim(),
          password: passwordLoginRef.current.value.trim(),
        });
        setUser(res.data.user);           // store in context
        return 'home';                    // navigate to home
      } catch {
        // bad creds → show error on both fields
        triggerEmailError('Invalid email or password');
        triggerPassError ('Invalid email or password');
        return null;
      }
    }
  
    // 3) initial “buttons” view
    if (!mode) {
      return (
        <div className="create-page">
          <h1>Welcome to Phreddit</h1>
          <button onClick={() => setMode('login')}>Log In</button>
          <button onClick={() => setMode('register')}>Register</button>
          <button onClick={() => { setUser({ guest: true }); setCurrentPage('home'); }}>
            Continue as Guest
          </button>
        </div>
      );
    }
  
    // 4) login form
    if (mode === 'login') {
      return (
        <div className="create-page">
          <h2>Log In</h2>
          <TextBox
            labelText="Email *"
            placeholderText="Enter your email (254 character max)"
            maxLength={254}
            inputRef={emailLoginRef}
            addValidation={({ validateInput, triggerError }) => {
              validations.push({ validateInput, triggerError });
              validateEmail     = validateInput;
              triggerEmailError = (msg) => triggerError(msg);
            }}
          />
          <TextBox
            labelText="Password *"
            placeholderText="Enter your password (128 character max)"
            maxLength={128}
            inputRef={passwordLoginRef}
            addValidation={({ validateInput, triggerError }) => {
              validations.push({ validateInput, triggerError });
              validatePass     = validateInput;
              triggerPassError = (msg) => triggerError(msg);
            }}
          />
          <SubmitButton
            innerText="Submit"
            validations={validations}
            updateOnSuccess={doLogin}
            renderOnSuccess="home"
          />
          <button onClick={() => setMode(null)}>← Back</button>
        </div>
      );
    }
  
    // 5) (stub) register form
    if (mode === 'register') {
        
        const registerValidations = [];
        
        // helper to run regex
        function isValidEmail(email) {
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        }
        
        // the form-submit callback
        async function doRegister() {
          // 1) field-level checks
          let ok = true;
          registerValidations.forEach(({ validateInput, triggerError }) => {
            if (!validateInput()) {
              triggerError();
              ok = false;
            }
          });
          if (!ok) return null;
        
          // 2) password rules
          const fn = firstNameRef.current.value.trim().toLowerCase();
          const ln = lastNameRef.current.value.trim().toLowerCase();
          const dn = displayRef.current.value.trim().toLowerCase();
          const em = emailRef.current.value.trim().toLowerCase();
          const pw = passwordRef.current.value;
          if (
            pw.toLowerCase().includes(fn) ||
            pw.toLowerCase().includes(ln) ||
            pw.toLowerCase().includes(dn) ||
            pw.toLowerCase().includes(em)
          ) {
            alert("Password must not contain your name, display name, or email.");
            return null;
          }
        
          // 3) call server
          try {
            const res = await axios.post('http://localhost:8000/auth/register', {
              firstName: fn,
              lastName:  ln,
              email:     em,
              displayName: dn,
              password:  pw,
            });
            // success—go back to welcome buttons
            return null; // we’ll setMode(null) below
          } catch (err) {
            // assume err.response.data.error has a message
            alert(err.response?.data?.error || "Registration failed");
            return null;
          }
        }
        
        return (
          <div className="create-page">
            <h2>Register</h2>
        
            <TextBox
              labelText="First Name *"
              placeholderText="First name"
              maxLength={50}
              inputRef={firstNameRef}
              addValidation={(v) => registerValidations.push(v)}
            />
            <TextBox
              labelText="Last Name *"
              placeholderText="Last name"
              maxLength={50}
              inputRef={lastNameRef}
              addValidation={(v) => registerValidations.push(v)}
            />
        
            <TextBox
              labelText="Email *"
              placeholderText="Enter your email"
              maxLength={254}
              inputRef={emailRef}
              addValidation={({ validateInput, triggerError }) => {
                registerValidations.push({ validateInput, triggerError });
                // wrap email format check
                const origValidate = validateInput;
                validateInput = () =>
                  origValidate() && isValidEmail(emailRef.current.value);
                const origTrigger = triggerError;
                triggerError = () =>
                  !isValidEmail(emailRef.current.value)
                    ? triggerError("Invalid email format.")
                    : origTrigger();
              }}
            />
        
            <TextBox
              labelText="Display Name *"
              placeholderText="The name people will see for you"
              maxLength={100}
              inputRef={displayRef}
              addValidation={(v) => registerValidations.push(v)}
            />
        
            <TextBox
              labelText="Password *"
              placeholderText="password..."
              maxLength={128}
              inputRef={passwordRef}
              addValidation={(v) => registerValidations.push(v)}
            />
            <TextBox
              labelText="Confirm Password *"
              placeholderText="password..."
              maxLength={128}
              inputRef={confirmRef}
              addValidation={({ validateInput, triggerError }) => {
                // 1) keep the built–in “not empty” check:
                registerValidations.push({ validateInput, triggerError });

                // 2) add a second rule: value must equal the password
                registerValidations.push({
                    validateInput: () =>
                        passwordRef.current.value === confirmRef.current.value,
                    triggerError: () =>
                        triggerError("Passwords must match.")
                    });
                }
              }
            />
        
            <SubmitButton
              innerText="Sign Up"
              validations={registerValidations}
              updateOnSuccess={async () => {
                const dest = await doRegister();
                if (dest === null) {
                  // on success, go back to the main welcome options
                  setMode(null);
                }
                return null;
              }}
              renderOnSuccess={null} // we handle navigation manually
            />
            <button onClick={() => setMode(null)}>← Back</button>
          </div>
        );
    }
  
    return null; // we handled 'guest' above by immediately navigating
  }