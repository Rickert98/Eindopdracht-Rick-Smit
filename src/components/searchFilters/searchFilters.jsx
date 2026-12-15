import styles from "./searchFilters.module.css";
import { useState, useEffect } from 'react';

function SearchFilter ({filterName, value, inputName, handleChange, query}) {
    const [isChecked, toggleIsChecked] = useState(false);

    useEffect (() => {
        const check = query?.includes(value.toString()) ?? false;
        toggleIsChecked(check);

        console.log('dit is de query:', query)
        console.log('dit is de value', value)
        console.log("dit is de check:", check)
    },[])

    function handleCheck (e) {
        e.target.checked  ? toggleIsChecked(true) : toggleIsChecked(false);
        handleChange(e)
    }


    return (
        <label className={styles['label']}>
            {filterName}
            <input
                className={styles['input']}
                type="checkbox"
                name={inputName}
                value={value}
                onChange={handleCheck}
                checked={isChecked}
            />
        </label>
    )
}

export default SearchFilter