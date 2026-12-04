import styles from "./searchFilters.module.css";

function SearchFilter ({filterName, value, inputName, handleChange, query}) {
    const isChecked = query ? query.filter((item) => {
        if (item === value) { return true} else { return false}
    }) : false;
    return (
        <label className={styles['label']}>
            {filterName}
            <input
                className={styles['input']}
                type="checkbox"
                name={inputName}
                value={value}
                onChange={handleChange}
                checked={isChecked === true ? true : false}
            />
        </label>
    )
}

export default SearchFilter