import '../stylesheets/createPages.css';

import { useState, useEffect, useRef } from "react";
import { usePageContext } from './pageContext';

export const TextBox = ({labelText, placeholderText, maxLength, inputRef, addValidation}) => {
    const [errorMessage, setErrorMessage] = useState("");

    function validateInput() {
        const value = inputRef.current.value;

        if (value.trim() === "") {
            return false;
        }
        if (maxLength !== -1 && value.length > maxLength) {
            return false;
        }

        setErrorMessage("");
        return true;
    }

    function triggerError(msg) {
        if (msg) {
            setErrorMessage(msg);
            return;
        }

        const value = inputRef.current.value;
        if (value.trim() === "") {
            setErrorMessage(`${labelText} cannot be empty.`);
        } else if (maxLength !== -1 && value.length > maxLength) {
            setErrorMessage(`${labelText} cannot exceed ${maxLength} characters.`);
        } else {
            setErrorMessage("");
        }
    }

    useEffect(() => { addValidation({ validateInput, triggerError }) }, []);

    return <div className="input-div">
        <label className="input-label"> {labelText} </label>
        <input className="input-box" type="text" placeholder={placeholderText} ref={inputRef}/>
        {errorMessage && <p className="error-message"> {errorMessage} </p>}
    </div>
};

export const SubmitButton = ({ innerText, validations, updateOnSuccess, renderOnSuccess="home"}) => {
    const { setCurrentPage } = usePageContext();
    const handleSubmit = async () => {
        let allValid = true;

        validations.forEach(({ validateInput, triggerError }) => {
            if (!validateInput()) {
                triggerError();
                allValid = false;
            }
        });

        if (allValid) {
            //Undefined is used to stay on page. Null is used to defer to renderOnSuccess for navigation 
            let optionalDest = await updateOnSuccess();
            console.log("All input validation checks passed!");
            if (optionalDest === null)  optionalDest = renderOnSuccess;
            if (typeof optionalDest === "string" && optionalDest.length > 0) {
              setCurrentPage(optionalDest);
            }
        } else {
            console.log("Form has input errors.");
        }
    };

    return <button className="submit-button" onClick={handleSubmit}> {innerText} </button>;
}

export const Dropdown = ({ label, items, selectedItem, setSelectedItem, getItemName, getItemID, addValidation, required, customSelections = []}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [error, setError] = useState("");
    const dropdownRef = useRef(null); 


    const toggleDropdown = () => {
        setIsOpen(!isOpen);
    };

    const handleSelection = (item) => {
        setSelectedItem(item);
        setIsOpen(false); 
        setError(""); 
    };

    const validateInput = required ? () => Boolean(selectedItem) : () => true;

    // Trigger error message dynamically based on the selectedItem
    const triggerError = required ? () => setError(selectedItem ? "" : `Please select a ${label}.`) : () => setError("");

    // Pass validation functions to SubmitButton
    useEffect(() => {addValidation({ validateInput, triggerError })}, []);

    // Handles closing when clicked outside of 
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
    
        if (isOpen) {
            document.addEventListener("click", handleClickOutside);
        }
    
        return () => {
            document.removeEventListener("click", handleClickOutside);
        };
    }, [isOpen]);

    return (
        <div className="input-div">
            <label className="input-label">{required ? `${label} *` : label}</label>
            <div className="dropdown-container" ref={dropdownRef}>
                <button
                    className="dropdown-button"
                    onClick={toggleDropdown}
                >
                    {selectedItem ? `${getItemName(selectedItem)} \u25BC` : `Select ${label} \u25BC`}
                </button>
                {isOpen && (
                    <div className="dropdown-content">
                        {customSelections.map((customItem) => (
                            <p 
                                key={customItem.id}
                                className="dropdown-selection"
                                onClick={() => handleSelection(customItem)} 
                            >
                                {customItem.content}
                            </p>
                        ))}
                        {items.map((item) => (
                            <p
                                key={getItemID(item)}
                                className="dropdown-selection"
                                onClick={() => handleSelection(item)} 
                            >
                                {getItemName(item)}
                            </p>
                        ))}
                    </div>
                )}
                {error && <p className="error-message">{error}</p>}
            </div>
        </div>
    );
}