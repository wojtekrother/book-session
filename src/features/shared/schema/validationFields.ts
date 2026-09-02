import z from "zod";

export function stringField(
    fieldName: string,
    min: number | null,
    max: number | null
) {
    let ret = z.string().trim();

    if (min != null) {
        if (min >= 1) {
            ret = ret.min(1, `${fieldName} is required`)
        }
        if (min >= 2) {
            ret = ret.min(
                min,
                `${fieldName} must contain at least ${min} characters`
            )
        }
    }

    if (max != null) {
        ret = ret.max(
            max,
            `${fieldName} can contain at most ${max} characters`
        );
    }

    return ret;
}

export function emailField(
    fieldName?: string,
) {
    const name = fieldName ?? "Email";

    return z.string().trim().min(1, `${name} is required`)
        .pipe(
            z.email(`${name} is invalid`)
        );

}