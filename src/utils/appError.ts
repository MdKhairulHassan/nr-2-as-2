// ------------------------------------------------------------- old code
// class AppError extends Error {
//   public statusCode: number;

//   constructor(statusCode: number, message: string) {
//     super(message);

//     this.statusCode = statusCode;

//     // Set the prototype explicitly
//     Object.setPrototypeOf(this, AppError.prototype);
//   }
// }

// export default AppError;

// -------------------------------------------------------------
export type TErrorDetail = {
  field: string;
  message: string;
};

class AppError extends Error {
  public statusCode: number;
  public errors?: TErrorDetail[] | undefined;

  constructor(statusCode: number, message: string, errors?: TErrorDetail[]) {
    super(message);

    this.statusCode = statusCode;
    this.errors = errors;

    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export default AppError;
