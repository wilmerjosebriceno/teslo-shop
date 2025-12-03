export const fileFilter = (
  req: Express.Request,
  file: Express.Multer.File,
  callback: Function,
) => {
  // console.log(file);

  if (!file) {
    return callback(new Error('File is empty'), false);
  }

  const fileExtension = file.mimetype.split('/')[1];
  const validExtensions = ['jpg', 'gif', 'jpeg', 'png', 'svg'];

  if (validExtensions.includes(fileExtension)) {
    return callback(null, true);
  } else
    //console.log(fileExtension);

    return callback(null, false);
};
