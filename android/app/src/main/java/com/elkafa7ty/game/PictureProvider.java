package com.elkafa7ty.game;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;

/** Hands one file to the app the player shares with: the last picture he took. Nothing else can be asked for, and nothing can be written. */
public class PictureProvider extends ContentProvider {
    static final String NAME = "elkafa7ty.jpg";
    static final Uri URI = Uri.parse("content://com.elkafa7ty.game.picture/" + NAME);

    private File picture() {
        return new File(getContext().getCacheDir(), NAME);
    }

    @Override
    public boolean onCreate() {
        return true;
    }

    @Override
    public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        if (!URI.equals(uri) || !"r".equals(mode)) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(picture(), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public Cursor query(Uri uri, String[] columns, String where, String[] with, String order) {
        if (!URI.equals(uri)) return null;
        String[] wanted = columns != null ? columns : new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor answer = new MatrixCursor(wanted, 1);
        Object[] row = new Object[wanted.length];
        for (int i = 0; i < wanted.length; i++) {
            if (OpenableColumns.DISPLAY_NAME.equals(wanted[i])) row[i] = NAME;
            else if (OpenableColumns.SIZE.equals(wanted[i])) row[i] = picture().length();
        }
        answer.addRow(row);
        return answer;
    }

    @Override
    public String getType(Uri uri) {
        return URI.equals(uri) ? "image/jpeg" : null;
    }

    @Override
    public Uri insert(Uri uri, ContentValues values) {
        throw new UnsupportedOperationException();
    }

    @Override
    public int delete(Uri uri, String where, String[] with) {
        throw new UnsupportedOperationException();
    }

    @Override
    public int update(Uri uri, ContentValues values, String where, String[] with) {
        throw new UnsupportedOperationException();
    }
}
