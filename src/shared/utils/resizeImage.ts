const resizeImage = async (file: File, width: number, height: number): Promise<Blob> => {
    const img = new Image();
    img.src = URL.createObjectURL(file);

    await new Promise(resolve => {
        img.onload = resolve;
    });

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0, width, height);

    return await new Promise(resolve =>
        canvas.toBlob(blob => resolve(blob!), "image/jpeg", 0.8)
    );
};


export default resizeImage;