var PermissionError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "PermissionError";
  }
};

export {
  PermissionError
};
