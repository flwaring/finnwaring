import { UploadIcon } from "@sanity/icons/Upload";
import { Button, Stack } from "@sanity/ui";
import { useToast } from "@sanity/ui/toast";
import { useRef, useState, type ChangeEvent } from "react";
import {
  insert,
  setIfMissing,
  useClient,
  type ArrayOfObjectsInputProps,
} from "sanity";
import { apiVersion } from "../environment";

const batchSize = 5;

export function BatchPhotoInput(props: ArrayOfObjectsInputProps) {
  const { onChange, readOnly, renderDefault } = props;
  const client = useClient({ apiVersion });
  const toast = useToast();
  const picker = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);

  const uploadPhoto = async (file: File) => {
    const asset = await client.assets.upload("image", file, { filename: file.name });
    return {
      _type: "photo",
      _key: crypto.randomUUID(),
      asset: { _type: "reference", _ref: asset._id },
    };
  };

  const uploadAll = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    const failed: string[] = [];
    setProgress({ done: 0, total: files.length });
    onChange(setIfMissing([]));

    for (let start = 0; start < files.length; start += batchSize) {
      const batch = files.slice(start, start + batchSize);
      const results = await Promise.allSettled(batch.map(uploadPhoto));
      const photos = results.flatMap((result, position) => {
        if (result.status === "fulfilled") return [result.value];
        failed.push(batch[position].name);
        return [];
      });
      if (photos.length > 0) onChange(insert(photos, "after", [-1]));
      setProgress({ done: start + batch.length, total: files.length });
    }

    setProgress(null);
    toast.push(
      failed.length === 0
        ? { status: "success", title: `${files.length} photos added` }
        : {
            status: "error",
            title: `${failed.length} of ${files.length} photos failed to upload`,
            description: failed.join(", "),
          },
    );
  };

  return (
    <Stack gap={3}>
      <input ref={picker} type="file" accept="image/*" multiple hidden onChange={uploadAll} />
      <Button
        icon={UploadIcon}
        mode="ghost"
        text={
          progress ? `Uploading ${progress.done} / ${progress.total}…` : "Upload multiple photos"
        }
        disabled={readOnly || progress !== null}
        onClick={() => picker.current?.click()}
      />
      {renderDefault(props)}
    </Stack>
  );
}
