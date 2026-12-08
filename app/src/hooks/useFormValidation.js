"use client";

import { useState, useCallback } from "react";

const validationRules = {
  required: () => (value) => ({
    isValid:
      value !== undefined && value !== null
        ? String(value).trim().length > 0
        : false,
    message: "This field is required",
  }),
  email: () => (value) => ({
    isValid: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    message: "Please enter a valid email address",
  }),
  minLength: (min) => (value) => ({
    isValid: value.length >= min,
    message: `Must be at least ${min} characters`,
  }),
  maxLength: (max) => (value) => ({
    isValid: value.length <= max,
    message: `Must be no more than ${max} characters`,
  }),
  password: () => (value) => ({
    isValid:
      value.length <= 128 &&
      /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{10,128}$/.test(value),
    message:
      "Password must be at least 10 characters and include both letters and numbers",
  }),
  username: () => (value) => ({
    isValid: /^[a-zA-Z0-9_]{3,20}$/.test(value),
    message:
      "Username must be 3-20 characters and can only contain letters, numbers, and underscores",
  }),
};

export const useFormValidation = (
  initialValues = {},
  validationSchema = {}
) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validateField = useCallback(
    (name, value) => {
      if (!validationSchema[name]) return { isValid: true, message: "" };

      const rules = validationSchema[name];
      for (const rule of rules) {
        let validatorFn;
        if (typeof rule === "function") {
          validatorFn = rule;
        } else if (validationRules[rule.name]) {
          validatorFn =
            rule.value !== undefined
              ? validationRules[rule.name](rule.value)
              : validationRules[rule.name]();
        } else {
          continue;
        }

        if (typeof validatorFn !== "function") {
          console.warn(
            `Validation rule '${rule.name}' did not return a function. Skipping.`
          );
          continue;
        }

        const { isValid, message } = validatorFn(value);
        if (!isValid) {
          return { isValid, message };
        }
      }

      return { isValid: true, message: "" };
    },
    [validationSchema]
  );

  const handleChange = useCallback(
    (e) => {
      const { name, value } = e.target;
      setValues((prev) => ({ ...prev, [name]: value }));

      if (touched[name]) {
        const { isValid, message } = validateField(name, value);
        setErrors((prev) => ({
          ...prev,
          [name]: isValid ? "" : message,
        }));
      }
    },
    [touched, validateField]
  );

  const handleBlur = useCallback(
    (e) => {
      const { name, value } = e.target;
      setTouched((prev) => ({ ...prev, [name]: true }));

      const { isValid, message } = validateField(name, value);
      setErrors((prev) => ({
        ...prev,
        [name]: isValid ? "" : message,
      }));
    },
    [validateField]
  );

  const validateForm = useCallback(() => {
    const newErrors = {};
    let isValid = true;

    Object.keys(validationSchema).forEach((name) => {
      const { isValid: fieldIsValid, message } = validateField(
        name,
        values[name] || ""
      );
      if (!fieldIsValid) {
        newErrors[name] = message;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  }, [validateField, values, validationSchema]);

  const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  return {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    validateForm,
    resetForm,
    setValues,
  };
};
