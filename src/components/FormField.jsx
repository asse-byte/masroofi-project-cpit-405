// =============================================
// FormField: حقل إدخال قابل لإعادة الاستخدام (عنوان + خانة + رسالة خطأ)
// مثال: <FormField label="الاسم" name="name" value={form.name} onChange={handleChange} error={errors.name} />
// =============================================

export default function FormField({ label, name, type = "text", value, onChange, error, ...rest }) {
  return (
    <div className="form-field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? name + "-error" : undefined}
        {...rest}
      />
      {error && (
        <p className="field-error" id={name + "-error"}>{error}</p>
      )}
    </div>
  );
}
