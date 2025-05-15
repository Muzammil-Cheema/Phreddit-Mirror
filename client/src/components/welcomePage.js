import '../stylesheets/createPages.css';

import { useState, useRef } from 'react';
import axios from 'axios';
import { TextBox, SubmitButton } from './formSubmission.js';
import { usePageContext } from './pageContext.js';
import { useUserContext } from './userContext.js';



export default function WelcomePage() {
    const { setCurrentPage } = usePageContext();
    const { user, setUser, login, register } = useUserContext();
    const [mode, setMode] = useState(null); // null | 'login' | 'register' | 'guest'
  
    // Refs for login/register form
    const firstNameRef   = useRef();
    const lastNameRef    = useRef();
    const emailRef       = useRef();
    const displayRef     = useRef();
    const passwordRef    = useRef();
    const confirmRef     = useRef();


//-------------------WELCOME-----------------------------------
    if (mode === null) {
        return (
          <div className="create-page">
            <h1>Welcome to Phreddit</h1>
            <button onClick={() => setMode('login')}>Log In</button>
            <button onClick={() => setMode('register')}>Register</button>
            <button onClick={() => {
              setUser({ guest: true });
              setCurrentPage('home');
            }}>
              Continue as Guest
            </button>
          </div>
        );
      }
  


//------------------LOGIN----------------------------------------
if (mode === 'login') {
    const validations = [];
    let triggerLoginEmailError, triggerLoginPasswordError;
  
    async function doLogin() {
        try {
            const userState = await login({
                email:    emailRef.current.value.trim(),
                password: passwordRef.current.value.trim(),
            });
            // console.log("USER STATE RETURNED FROM LOGIN: ", userState);
            return 'home';
        } catch (err) {
            // expect err to be { field, message }
            console.log(err);
            // console.log(triggerLoginEmailError);
            // console.log(triggerLoginPasswordError);
            if (err.field === 'email') {
                triggerLoginEmailError(err.message || 'No account with that email');
            } else if (err.field === 'password') {
                triggerLoginPasswordError(err.message || 'Incorrect password');
            } else {
            // fallback: generic on both
                triggerLoginEmailError('Invalid credentials');
                triggerLoginPasswordError('Invalid credentials');
            }
            return undefined;
        }
    }
  
    return (
      <div className="create-page">
        <h2>Log In</h2>
  
        <TextBox
          labelText="Email *"
          placeholderText="Enter your email"
          maxLength={254}
          inputRef={emailRef}
          addValidation={({ validateInput, triggerError }) => {
            // built-in “not empty” rule
            validations.push({ validateInput, triggerError });
            // capture the trigger so we can call it in doLogin()
            triggerLoginEmailError = (msg) => triggerError(msg);
          }}
        />
  
        <TextBox
          labelText="Password *"
          placeholderText="Enter your password"
          maxLength={128}
          inputRef={passwordRef}
          addValidation={({ validateInput, triggerError }) => {
            // built-in “not empty” rule
            validations.push({ validateInput, triggerError });
            triggerLoginPasswordError = (msg) => triggerError(msg);
          }}
        />
  
        <SubmitButton
          innerText="Submit"
          validations={validations}
          updateOnSuccess={async () => {
            const dest = await doLogin();
            if (dest === 'home') {   //On successful login, go home
                console.log("User object: ", user);
                setCurrentPage('home');
            }
            // Else, we stay on login and dont navigate anywhere
            return null;
          }}
          renderOnSuccess={null}        // Navigation handled with doLogin and updateOnSuccess
        />
  
        <button onClick={() => setMode(null)}> Return To Welcome Page </button>
      </div>
    );
  }
  
  


//------------------REGISTER----------------------------------------
    if (mode === 'register') {
        let triggerEmailError;
        let triggerDisplayNameError;
        const registerValidations = [];
        
        // helper to run regex
        function isValidEmail(email) {
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        }
        
        // the form-submit callback
        async function doRegister() {
            try {
                await register({ 
                    firstName:   firstNameRef.current.value.trim(),
                    lastName:    lastNameRef.current.value.trim(),
                    email:       emailRef.current.value.trim(),
                    displayName: displayRef.current.value.trim(),
                    password:    passwordRef.current.value,
                });
                return null;    // success handled by SubmitButton navigation
            } catch (err) {
                console.log("ERROR IN doRegister: ", err);
                if (err.field === 'email') {
                    console.log("triggerring email error", triggerEmailError);
                    triggerEmailError(err.message);
                } else if (err.field === 'displayName') {
                    triggerDisplayNameError(err.message);
                } else {
                    // some other
                    alert('Registration failed unexpectedly');
                }
                return undefined;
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
                // built-in not-empty
                registerValidations.push({ validateInput, triggerError });
                // email-format rule
                registerValidations.push({
                  validateInput: () => isValidEmail(emailRef.current.value),
                  triggerError: () => triggerError('Invalid email format.'),
                });
                // capture for server errors
                // emailErrorTrigger.current = triggerError;
                triggerEmailError = (msg) => triggerError(msg);
            }}
            />
        
            <TextBox
              labelText="Display Name *"
              placeholderText="The name people will see for you"
              maxLength={100}
              inputRef={displayRef}
              addValidation={({ validateInput, triggerError }) => {
                registerValidations.push({ validateInput, triggerError });
                // displayNameErrorTrigger.current = triggerError;
                triggerDisplayNameError = (msg) => triggerError(msg);
            }}
            />
        
            <TextBox
              labelText="Password *"
              placeholderText="password..."
              maxLength={128}
              inputRef={passwordRef}
              addValidation={({ validateInput, triggerError }) => {
                // 1) the built-in “not empty & length” rule
                registerValidations.push({ validateInput, triggerError });
            
                // 2) our custom “no personal substring” rule
                registerValidations.push({
                  validateInput: () => {
                    const pw = passwordRef.current.value.trim().toLowerCase();
                    const fn = firstNameRef.current.value.trim().toLowerCase();
                    const ln = lastNameRef.current.value.trim().toLowerCase();
                    const dn = displayRef.current.value.trim().toLowerCase();
                    const em = emailRef.current.value.trim().toLowerCase();
                    // return true only if none of those substrings appear
                    return !(
                      pw.includes(fn) ||
                      pw.includes(ln) ||
                      pw.includes(dn) ||
                      pw.includes(em)
                    );
                  },
                  triggerError: () =>
                    triggerError(
                      "Password must not contain your first name, last name, display name, or email."
                    )
                });
              }}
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
                  setMode(dest);
                }
                // Else, we stay on register and dont navigate anywhere
                return dest;
              }}
              renderOnSuccess={null}
            />

            <button onClick={() => setMode(null)}> Return To Welcome Page </button>
          </div>
        );
    }
  
    return null; // we handled 'guest' above by immediately navigating
}